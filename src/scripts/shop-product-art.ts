import type { Shop } from '#shop/shop-state.ts';
import { cloneSvgTemplate, fieldValue, findPart } from '#shop/shop-elements.ts';
import { syncLabelPlate } from '#shop/shop-label-plate.ts';
import { copy } from '#source/copy.ts';
import { hslFromHex, recolorSvgText, washedStopColor } from '#source/kit-colors.ts';
import { smallestPackQuantity } from '#source/packs.ts';
import { previewAccent } from '#source/product-preview-colors.ts';

const HALF = 0.5;
const ART_DELAY_IN_MILLISECONDS = 30;
const ART_LABEL_TOP_RATIO = 0.82;
const ART_LABEL_SPAN_RATIO = 0.75;
const ART_NOTE_WIDTH_IN_PIXELS = 140;
const ART_VIEWBOX_WIDTH_IN_PIXELS = 560;
const BACKGROUND_GRADIENT_PATTERN = /(?:^|-)background$/iu;
const DEFAULT_ART_COLOR = 'var(--color-rose-460)';
const fallbackLabelPoint = { left: 72, top: 120 };
const GALLERY_LABEL_TRANSFORM = 'translate(280 344)';
const noteFontSize = { minimum: 8, start: 14 };
const QUANTITY_BUBBLE_INSET_IN_PIXELS = 58;
const VARIABLE_PATTERN = /^var\((?<name>--[\w-]+)\)$/u;
const VIEWBOX_PATTERN = /^\S+ \S+ (?<width>\S+) \S+$/u;
const svgTexts = new Map<string, string>();

export function scheduleProductArt(shop: Shop): void {
  const { productArt } = shop.state;
  const stage = findPart('personalization-preview', HTMLElement);
  const state = artState(stage);
  if (stage == null || state == null) {
    return;
  }
  if (stage.dataset.galleryActive === 'true') {
    syncGalleryArt(stage, state);
    return;
  }
  const live = findPart('product-art-live', SVGSVGElement, stage);
  const key = artKey(state);
  if (live != null && productArt.key === key) {
    writeArtCopy(live, state);
    return;
  }
  globalThis.clearTimeout(productArt.timer ?? undefined);
  productArt.timer = globalThis.setTimeout(() => {
    void buildProductArt(shop, key);
  }, ART_DELAY_IN_MILLISECONDS);
}

export function stopProductArt(shop: Shop, stage: HTMLElement): void {
  const { state } = shop;
  globalThis.clearTimeout(state.productArt.timer ?? undefined);
  findPart('product-art-live', SVGSVGElement, stage)?.remove();
  state.productArt.key = '';
}

export function syncGalleryArt(stage: HTMLElement, state: ArtState | null = artState(stage)): void {
  const container = findPart('product-gallery-art', HTMLElement, stage);
  const svg = findPart('product-gallery-personalization', SVGSVGElement, container ?? stage);
  if (state == null || container == null || svg == null) {
    return;
  }
  if (findPart('product-art-label', SVGGElement, svg) == null) {
    svg.append(...galleryArtParts(stage, svg));
  }
  writeArtCopy(svg, state);
  container.toggleAttribute('hidden', stage.dataset.galleryActive !== 'true');
}

function addArtCopy(svg: SVGSVGElement, state: ArtState): void {
  const label = cloneSvgTemplate('product-art-label-template', SVGGElement);
  if (label == null) {
    return;
  }
  const slot = labelSlot(svg);
  const point =
    slot == null
      ? fallbackLabelPoint
      : {
          left: sizeAttribute(slot, 'x') + sizeAttribute(slot, 'width') * HALF,
          top: sizeAttribute(slot, 'y') + sizeAttribute(slot, 'height') * ART_LABEL_TOP_RATIO,
        };
  label.setAttribute('transform', `translate(${String(point.left)} ${String(point.top)})`);
  (slot?.parentElement ?? svg).append(label);
  const matrix = svg
    .getScreenCTM()
    ?.inverse()
    .multiply(label.getScreenCTM() ?? new DOMMatrix());
  if (matrix != null) {
    label.dataset.artTransform = `matrix(${[matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f].join(' ')})`;
  }
  const bubble = quantityBubble(svg);
  if (bubble != null) {
    svg.append(bubble);
  }
  writeArtCopy(svg, state);
}

function artKey(state: ArtState): string {
  return [state.source, state.color, state.background, state.units].join('|');
}

function artState(stage: HTMLElement | null): ArtState | null {
  const form = findPart('product-form', HTMLFormElement);
  const source = stage?.dataset.artSource ?? '';
  if (form == null || source.length === 0) {
    return null;
  }
  const accent = chosenAccent(form);
  stage?.style.setProperty('--product-preview-background', accent);
  stage?.style.setProperty('--product-preview-accent', accent);
  const units = fieldValue(form, '[name=person-units]:checked');
  return {
    age: fieldValue(form, '[name=person-age]'),
    background: accent,
    color: accent,
    name: fieldValue(form, '[name=person-name]'),
    notes: fieldValue(form, '[name=person-notes]'),
    source,
    units: units.length > 0 ? units : String(smallestPackQuantity()),
  };
}

function chosenAccent(form: HTMLFormElement): string {
  const detail = form.closest<HTMLElement>('[data-part="product-detail"]');
  return previewAccent({
    categoryId: detail?.dataset.productCategory ?? null,
    isBoyChosen: form.querySelector('[data-tone="boys"] input:checked') != null,
    isGenderChosen: form.querySelector('[data-choice="gender"] input:checked') != null,
    tone: detail?.dataset.productTone ?? null,
  });
}

async function buildProductArt(shop: Shop, key: string): Promise<void> {
  const { productArt } = shop.state;
  const stage = findPart('personalization-preview', HTMLElement);
  const state = wantedArtState(stage, key);
  if (stage == null || state == null) {
    return;
  }
  const svgText = await productSvgText(state.source);
  if (svgText == null || wantedArtState(stage, key) == null) {
    return;
  }
  const art = parsedArt(svgText, state);
  if (art == null) {
    return;
  }
  art.setAttribute('aria-label', artLabel(stage, state));
  findPart('product-art-live', SVGSVGElement, stage)?.remove();
  findPart('product-art-container', HTMLElement, stage)?.append(art);
  addArtCopy(art, state);
  productArt.key = key;
}

function artLabel(stage: HTMLElement, state: ArtState): string {
  const name = state.name.length > 0 ? state.name : copy.text.kitPreviewLabel;
  return findPart('active-product-image', HTMLImageElement, stage)?.alt ?? name;
}

function parsedArt(svgText: string, state: ArtState): SVGSVGElement | null {
  const { hue } = hslFromHex(resolvedColor(state.color));
  const art = new DOMParser().parseFromString(
    recolorSvgText(svgText, hue),
    'image/svg+xml',
  ).documentElement;
  if (!(art instanceof SVGSVGElement)) {
    return null;
  }
  paintBackground(art, state.background);
  for (const script of art.querySelectorAll('script')) {
    script.remove();
  }
  art.setAttribute('class', 'product-photo product-art-live');
  art.dataset.part = 'product-art-live';
  art.setAttribute('role', 'img');
  art.setAttribute('overflow', 'hidden');
  return art;
}

function wantedArtState(stage: HTMLElement | null, key: string): ArtState | null {
  const state = artState(stage);
  const isWanted =
    state != null && artKey(state) === key && stage?.dataset.galleryActive !== 'true';
  return isWanted ? state : null;
}

function fitNote(note: SVGTextElement): void {
  let fontSize = Number(note.getAttribute('font-size')) || noteFontSize.start;
  while (
    fontSize > noteFontSize.minimum &&
    note.getComputedTextLength() > ART_NOTE_WIDTH_IN_PIXELS
  ) {
    fontSize -= 1;
    note.setAttribute('font-size', String(fontSize));
  }
}

function galleryArtParts(stage: HTMLElement, svg: SVGSVGElement): ReadonlyArray<SVGElement> {
  const label = cloneSvgTemplate('product-art-label-template', SVGGElement);
  const live = findPart('product-art-live', SVGSVGElement, stage);
  const liveLabel = findPart('product-art-label', SVGGElement, live ?? stage);
  label?.setAttribute('transform', liveLabel?.dataset.artTransform ?? GALLERY_LABEL_TRANSFORM);
  return [label, quantityBubble(svg)].filter((part) => part != null);
}

function labelSlot(svg: SVGSVGElement): SVGRectElement | null {
  const piece =
    findPart('art-label-group', SVGGElement, svg) ??
    svg.querySelector('g[class]') ??
    svg.querySelector('g');
  const rectangles = [...(piece?.querySelectorAll('rect') ?? [])];
  const marked = rectangles.find((rectangle) => Object.hasOwn(rectangle.dataset, 'labelSlot'));
  if (marked != null) {
    return marked;
  }
  const viewWidth = viewBoxWidth(svg);
  return (
    rectangles
      .filter((rectangle) => sizeAttribute(rectangle, 'width') < viewWidth * ART_LABEL_SPAN_RATIO)
      .toSorted((one, other) => rectangleArea(other) - rectangleArea(one))
      .at(0) ?? null
  );
}

function paintBackground(svg: SVGSVGElement, color: string): void {
  if (color.length === 0) {
    return;
  }
  const background = hslFromHex(resolvedColor(color));
  for (const gradient of svg.querySelectorAll('linearGradient, radialGradient')) {
    if (!BACKGROUND_GRADIENT_PATTERN.test(gradient.id)) {
      continue;
    }
    for (const stop of gradient.querySelectorAll('stop')) {
      const stopColor = stop.getAttribute('stop-color') ?? '';
      stop.setAttribute('stop-color', washedStopColor(resolvedColor(stopColor), background));
    }
  }
}

async function productSvgText(source: string): Promise<string | null> {
  const saved = svgTexts.get(source);
  if (saved != null) {
    return saved;
  }
  try {
    const response = await fetch(source);
    if (!response.ok) {
      return null;
    }
    const text = await response.text();
    svgTexts.set(source, text);
    return text;
  } catch {
    return null;
  }
}

function quantityBubble(svg: SVGSVGElement): SVGGElement | null {
  const bubble = cloneSvgTemplate('product-art-quantity-template', SVGGElement);
  const width = viewBoxWidth(svg);
  bubble?.setAttribute(
    'transform',
    `translate(${String(width - QUANTITY_BUBBLE_INSET_IN_PIXELS)} ${String(QUANTITY_BUBBLE_INSET_IN_PIXELS)})`,
  );
  return bubble;
}

function rectangleArea(rectangle: SVGRectElement): number {
  return sizeAttribute(rectangle, 'width') * sizeAttribute(rectangle, 'height');
}

function resolvedColor(color: string): string {
  const name = VARIABLE_PATTERN.exec(color.trim())?.groups?.name;
  if (name == null) {
    return color.length > 0 ? color : resolvedColor(DEFAULT_ART_COLOR);
  }
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function sizeAttribute(rectangle: SVGRectElement, name: string): number {
  return Number(rectangle.getAttribute(name));
}

function viewBoxWidth(svg: SVGSVGElement): number {
  const { width = '' } = VIEWBOX_PATTERN.exec(svg.getAttribute('viewBox') ?? '')?.groups ?? {};
  return Number(width) || ART_VIEWBOX_WIDTH_IN_PIXELS;
}

function writeArtCopy(svg: SVGSVGElement, state: ArtState): void {
  const color = state.color.length > 0 ? state.color : DEFAULT_ART_COLOR;
  syncLabelPlate(svg, state);
  const quantity = findPart('product-art-quantity', SVGTextElement, svg);
  if (quantity != null) {
    quantity.textContent = state.units;
    quantity.setAttribute('fill', color);
  }
  findPart('product-art-quantity-circle', SVGCircleElement, svg)?.setAttribute('stroke', color);
  const note = findPart('product-art-note', SVGTextElement, svg);
  if (note == null) {
    return;
  }
  note.textContent = state.notes;
  note.setAttribute('display', state.notes.length > 0 ? 'inline' : 'none');
  fitNote(note);
}

export type ArtState = {
  age: string;
  background: string;
  color: string;
  name: string;
  notes: string;
  source: string;
  units: string;
};

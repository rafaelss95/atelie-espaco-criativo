import { findPart, prefersReducedMotion, restartAnimation } from '#shop/shop-elements.ts';
import { copy } from '#source/copy.ts';
import {
  PERSONALIZATION_LABEL_AGE_BADGE_MAXIMUM_WIDTH_IN_PIXELS,
  PERSONALIZATION_LABEL_NAME_MAXIMUM_WIDTH_IN_PIXELS,
  PERSONALIZATION_LABEL_NAME_MINIMUM_FONT_SIZE_IN_PIXELS,
  PERSONALIZATION_LABEL_NAME_START_FONT_SIZE_IN_PIXELS,
  resolvePersonalizationAgeDisplay,
  resolvePersonalizationNameDisplay,
} from '#source/personalization-preview.ts';

const HALF = 0.5;
const AGE_BADGE_HEIGHT_IN_PIXELS = 18;
const AGE_BADGE_MINIMUM_WIDTH_IN_PIXELS = 44;
const AGE_BADGE_PADDING_IN_PIXELS = 10;
const DEFAULT_ACCENT = 'var(--personalization-accent-default)';
const NAME_LINE_SPACING = 1.15;
const PLACEHOLDER_BADGE_OPACITY = '0.82';
const WORD_SEPARATOR_PATTERN = /\s+/u;

export function syncLabelPlate(root: ParentNode, label: LabelCopy): void {
  const plate = findPart('product-art-plate', SVGGElement, root);
  if (plate == null) {
    return;
  }
  const placeholders = {
    age: copy.text.personalizationPreviewPlaceholderAge,
    name: copy.text.personalizationPreviewPlaceholderName,
  };
  const accent = label.color.length > 0 ? label.color : DEFAULT_ACCENT;
  const name = resolvePersonalizationNameDisplay(label.name, placeholders);
  const age = resolvePersonalizationAgeDisplay(label.age, placeholders);
  findPart('product-art-card', SVGRectElement, plate)?.setAttribute('stroke', accent);
  const nameText = findPart('product-art-name', SVGTextElement, plate);
  if (nameText != null) {
    layoutName(nameText, name.text);
    nameText.setAttribute(
      'fill',
      name.isPlaceholder
        ? 'var(--personalization-name-placeholder)'
        : 'var(--personalization-name-ink)',
    );
    nameText.toggleAttribute('data-placeholder', name.isPlaceholder);
  }
  syncAgeBadge(plate, { accent, isPlaceholder: age.isPlaceholder, text: age.text });
  plate.toggleAttribute('hidden', name.isPlaceholder && age.isPlaceholder);
  if (!prefersReducedMotion()) {
    restartAnimation(plate, 'data-pulse');
  }
}

function fitText(text: SVGTextElement, size: TextFit): void {
  let fontSize = size.start;
  text.setAttribute('font-size', String(fontSize));
  while (fontSize > size.minimum && text.getComputedTextLength() > size.maximumWidth) {
    fontSize -= 1;
    text.setAttribute('font-size', String(fontSize));
  }
}

function layoutName(text: SVGTextElement, name: string): void {
  const first = findPart('product-art-name-first', SVGTSpanElement, text);
  const second = findPart('product-art-name-second', SVGTSpanElement, text);
  if (first == null || second == null) {
    return;
  }
  const words = name.trim().split(WORD_SEPARATOR_PATTERN);
  const middle = Math.ceil(words.length * HALF);
  const isTwoLines = words.length > 1;
  first.textContent = isTwoLines ? words.slice(0, middle).join(' ') : name.trim();
  second.textContent = isTwoLines ? words.slice(middle).join(' ') : '';
  let fontSize = PERSONALIZATION_LABEL_NAME_START_FONT_SIZE_IN_PIXELS;
  const place = (): number => {
    text.setAttribute('font-size', String(fontSize));
    const gap = isTwoLines ? NAME_LINE_SPACING * fontSize : 0;
    first.setAttribute('dy', String(-gap * HALF));
    second.setAttribute('dy', String(gap));
    return Math.max(first.getComputedTextLength(), second.getComputedTextLength());
  };
  while (
    fontSize > PERSONALIZATION_LABEL_NAME_MINIMUM_FONT_SIZE_IN_PIXELS &&
    place() > PERSONALIZATION_LABEL_NAME_MAXIMUM_WIDTH_IN_PIXELS
  ) {
    fontSize -= 1;
  }
}

function syncAgeBadge(plate: SVGGElement, badge: AgeBadge): void {
  const background = findPart('product-art-age-background', SVGRectElement, plate);
  const text = findPart('product-art-age', SVGTextElement, plate);
  if (background == null || text == null) {
    return;
  }
  text.textContent = badge.text;
  text.setAttribute(
    'fill',
    badge.isPlaceholder
      ? 'var(--personalization-placeholder-muted)'
      : 'var(--personalization-label-on-accent)',
  );
  fitText(text, {
    maximumWidth: PERSONALIZATION_LABEL_AGE_BADGE_MAXIMUM_WIDTH_IN_PIXELS,
    minimum: PERSONALIZATION_LABEL_NAME_MINIMUM_FONT_SIZE_IN_PIXELS,
    start: 10,
  });
  const width = Math.max(
    text.getComputedTextLength() + AGE_BADGE_PADDING_IN_PIXELS / HALF,
    AGE_BADGE_MINIMUM_WIDTH_IN_PIXELS,
  );
  background.setAttribute('x', String(-width * HALF));
  background.setAttribute('y', String(-AGE_BADGE_HEIGHT_IN_PIXELS * HALF));
  background.setAttribute('width', String(width));
  background.setAttribute('height', String(AGE_BADGE_HEIGHT_IN_PIXELS));
  background.setAttribute(
    'fill',
    badge.isPlaceholder ? 'var(--personalization-age-badge-placeholder)' : badge.accent,
  );
  background.setAttribute('opacity', badge.isPlaceholder ? PLACEHOLDER_BADGE_OPACITY : '1');
}

type AgeBadge = { accent: string; isPlaceholder: boolean; text: string };

export type LabelCopy = { age: string; color: string; name: string };

type TextFit = { maximumWidth: number; minimum: number; start: number };

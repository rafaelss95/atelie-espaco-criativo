import type { Page } from '#scripts/state';
import type { LabelLine, LabelText, WidthOf } from '#source/label-name-lines';
import { fieldValue, findPart, findParts } from '#scripts/elements';
import { labelDeskNote } from '#source/copy';
import { labelNameLines } from '#source/label-name-lines';

const MEASURED_SIZE_IN_PIXELS = 100;
const REPEATED_SPACE_PATTERN = /\s+/gu;
const VECTOR_NAMESPACE = 'http://www.w3.org/2000/svg';

export function startLabelDesk({ signal }: Page): void {
  const desk = findPart('label-desk', HTMLElement);
  const form = findPart('label-form', HTMLFormElement);
  const uses = findPart('label-uses', HTMLElement);
  if (desk == null || form == null || uses == null) {
    return;
  }
  const write = (): void => {
    writeOrder(desk, form);
  };
  const open = (): void => {
    zoomTo(desk, '');
    write();
    void writeWithFonts(write);
  };
  findPart('overlay-open', HTMLButtonElement, uses)?.addEventListener('click', open, { signal });
  startZoom(desk, signal);
}

function lineElement({ baseline, left, size, text }: LabelLine): SVGTextElement {
  const element = document.createElementNS(VECTOR_NAMESPACE, 'text');
  element.setAttribute('font-size', String(size));
  element.setAttribute('x', String(left));
  element.setAttribute('y', String(baseline));
  element.textContent = text;
  return element;
}

function orderValue(form: HTMLFormElement, name: string): string {
  return fieldValue(form, `[name=${name}]`).replaceAll(REPEATED_SPACE_PATTERN, ' ');
}

function startZoom(desk: HTMLElement, signal: AbortSignal): void {
  const sizes = findParts('label-desk-size', HTMLButtonElement, desk);
  for (const place of [sizes, findParts('label-desk-pin', HTMLElement, desk)].flat()) {
    const toggle = (): void => {
      const { mark = '' } = place.dataset;
      zoomTo(desk, desk.dataset.zoom === mark ? '' : mark);
    };
    place.addEventListener('click', toggle, { signal });
  }
  const showWhole = (): void => {
    const chosenSize = sizes.find(({ dataset }) => dataset.mark === desk.dataset.zoom);
    zoomTo(desk, '');
    chosenSize?.focus({ preventScroll: true });
  };
  findPart('label-desk-whole', HTMLButtonElement, desk)?.addEventListener('click', showWhole, {
    signal,
  });
}

function widthMeter(names: Element): WidthOf {
  const { fontFamily, fontWeight } = getComputedStyle(names);
  const context = document.createElement('canvas').getContext('2d');
  if (context == null) {
    return ({ length }) => length;
  }
  context.font = `${fontWeight} ${String(MEASURED_SIZE_IN_PIXELS)}px ${fontFamily}`;
  return (text) => context.measureText(text).width / MEASURED_SIZE_IN_PIXELS;
}

function writeNames(names: SVGSVGElement, text: LabelText): void {
  const widthOf = widthMeter(names);
  for (const label of findParts('label-desk-name', SVGGElement, names)) {
    const lines = labelNameLines(label.dataset.mark ?? '', text, widthOf);
    label.replaceChildren(...lines.map((line) => lineElement(line)));
  }
}

function writeOrder(desk: HTMLElement, form: HTMLFormElement): void {
  const [name, schoolClass, theme] = [
    orderValue(form, 'person-name'),
    orderValue(form, 'person-class'),
    orderValue(form, 'label-theme'),
  ];
  const nameHint = findPart('label-desk-name-hint', HTMLElement, desk);
  const names = findPart('label-desk-names', SVGSVGElement, desk);
  const note = findPart('label-desk-note', HTMLElement, desk);
  if (nameHint == null || names == null || note == null) {
    return;
  }
  const { sampleClass = '', sampleName = '' } = names.dataset;
  const isNamed = name.length > 0;
  writeNames(names, {
    name: isNamed ? name : sampleName,
    schoolClass: isNamed || schoolClass.length > 0 ? schoolClass : sampleClass,
  });
  nameHint.hidden = isNamed;
  note.hidden = [name, schoolClass, theme].every(({ length }) => length === 0);
  note.textContent = labelDeskNote(theme);
}

async function writeWithFonts(write: () => void): Promise<void> {
  await document.fonts.ready;
  write();
}

function zoomTo(desk: HTMLElement, mark: string): void {
  const { dataset } = desk;
  dataset.zoom = mark;
  for (const size of findParts('label-desk-size', HTMLButtonElement, desk)) {
    size.ariaPressed = String(size.dataset.mark === mark);
  }
  const whole = findPart('label-desk-whole', HTMLButtonElement, desk);
  whole?.toggleAttribute('hidden', mark.length === 0);
}

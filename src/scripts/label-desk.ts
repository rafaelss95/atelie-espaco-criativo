import type { Page } from '#scripts/state';
import type { LabelLine, LabelText, WidthOf } from '#source/label-name-lines';
import { startDeskZoom } from '#scripts/desk-zoom';
import { fieldValue, findPart, findParts } from '#scripts/elements';
import { labelDeskNote } from '#source/copy';
import { labelNameLines } from '#source/label-name-lines';
import { LABEL_USES_OVERLAY_ID } from '#source/overlay';

const MEASURED_SIZE_IN_PIXELS = 100;
const REPEATED_SPACE_PATTERN = /\s+/gu;
const VECTOR_NAMESPACE = 'http://www.w3.org/2000/svg';

export function startLabelDesk({ signal }: Page): void {
  const desk = findPart('label-desk', HTMLElement);
  if (desk == null) {
    return;
  }
  const write = (): void => {
    writeOrder(desk);
  };
  const zoom = startDeskZoom(desk, signal);
  write();
  void writeWithFonts(write);
  document.addEventListener('input', write, { signal });
  const openers = findParts('overlay-open', HTMLButtonElement).filter(
    ({ dataset }) => dataset.overlay === LABEL_USES_OVERLAY_ID,
  );
  for (const opener of openers) {
    const open = (): void => {
      zoom?.open(opener.dataset.mark ?? '');
      write();
      void writeWithFonts(write);
    };
    opener.addEventListener('click', open, { signal });
  }
}

function lineElement({ baseline, left, size, text }: LabelLine): SVGTextElement {
  const element = document.createElementNS(VECTOR_NAMESPACE, 'text');
  element.setAttribute('font-size', String(size));
  element.setAttribute('x', String(left));
  element.setAttribute('y', String(baseline));
  element.textContent = text;
  return element;
}

function orderValue(name: string): string {
  return fieldValue(document, `[name=${name}]`).replaceAll(REPEATED_SPACE_PATTERN, ' ');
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
    const lines = labelNameLines(label.dataset.shape ?? '', text, widthOf);
    label.replaceChildren(...lines.map((line) => lineElement(line)));
  }
}

function writeNote(desk: HTMLElement, isNamed: boolean): void {
  const nameHint = findPart('label-desk-name-hint', HTMLElement, desk);
  const note = findPart('label-desk-note', HTMLElement, desk);
  if (nameHint == null || note == null) {
    return;
  }
  nameHint.hidden = isNamed;
  note.hidden = !isNamed;
  note.textContent = labelDeskNote(orderValue('label-theme'));
}

function writeOrder(desk: HTMLElement): void {
  const scenes = findParts('label-desk-names', SVGSVGElement);
  const [names] = scenes;
  if (names == null) {
    return;
  }
  const { sampleClass = '', sampleName = '' } = names.dataset;
  const name = orderValue('person-name');
  const schoolClass = orderValue('person-class');
  const isNamed = name.length > 0;
  for (const scene of scenes) {
    writeNames(scene, {
      name: isNamed ? name : sampleName,
      schoolClass: isNamed || schoolClass.length > 0 ? schoolClass : sampleClass,
    });
  }
  writeNote(desk, isNamed);
}

async function writeWithFonts(write: () => void): Promise<void> {
  await document.fonts.ready;
  write();
}

import type { LabelLine, LabelText, WidthOf } from '#source/label-name-lines';
import { orderWords } from '#scripts/order-words';
import { labelNameLines } from '#source/label-name-lines';

const MEASURED_SIZE_IN_PIXELS = 100;
const VECTOR_NAMESPACE = 'http://www.w3.org/2000/svg';

export function labelText({ sampleClass = '', sampleName = '' }: DOMStringMap): LabelText {
  const { name, schoolClass } = orderWords();
  const isNamed = name.length > 0;
  return {
    name: isNamed ? name : sampleName,
    schoolClass: isNamed || schoolClass.length > 0 ? schoolClass : sampleClass,
  };
}

export function writeNames(names: ReadonlyArray<SVGGElement>, text: LabelText): void {
  const [first] = names;
  if (first == null) {
    return;
  }
  const widthOf = widthMeter(first);
  for (const name of names) {
    const lines = labelNameLines(name.dataset.shape ?? '', text, widthOf);
    name.replaceChildren(...lines.map((line) => lineElement(line)));
  }
}

export async function writeWithFonts(write: () => void): Promise<void> {
  await document.fonts.ready;
  write();
}

function lineElement({ baseline, left, size, text }: LabelLine): SVGTextElement {
  const element = document.createElementNS(VECTOR_NAMESPACE, 'text');
  element.setAttribute('font-size', String(size));
  element.setAttribute('x', String(left));
  element.setAttribute('y', String(baseline));
  element.textContent = text;
  return element;
}

function widthMeter(name: Element): WidthOf {
  const { fontFamily, fontWeight } = getComputedStyle(name);
  const context = document.createElement('canvas').getContext('2d');
  if (context == null) {
    return ({ length }) => length;
  }
  context.font = `${fontWeight} ${String(MEASURED_SIZE_IN_PIXELS)}px ${fontFamily}`;
  return (text) => context.measureText(text).width / MEASURED_SIZE_IN_PIXELS;
}

import type { LabelInk } from '#source/label-name-areas';
import type { LabelLine, LabelText, WidthOf } from '#source/label-name-lines';
import { hasOrderWords, orderWords } from '#scripts/order-words';
import { labelNameLines } from '#source/label-name-lines';

const MEASURED_SIZE_IN_PIXELS = 100;
const VECTOR_NAMESPACE = 'http://www.w3.org/2000/svg';

export function fontOf(name: Element): string {
  const { fontFamily, fontWeight } = getComputedStyle(name);
  return `${fontWeight} ${String(MEASURED_SIZE_IN_PIXELS)}px ${fontFamily}`;
}

export function labelText({
  emptyClass = '',
  emptyName = '',
  exampleClass = '',
  exampleName = '',
}: DOMStringMap): LabelText {
  if (!hasOrderWords()) {
    return { name: exampleName, schoolClass: exampleClass };
  }
  const { name, schoolClass } = orderWords();
  return {
    name: name.length > 0 ? name : emptyName,
    schoolClass: schoolClass.length > 0 ? schoolClass : emptyClass,
  };
}

export function widthMeter(name: Element): WidthOf {
  const context = document.createElement('canvas').getContext('2d');
  if (context == null) {
    return ({ length }) => length;
  }
  context.font = fontOf(name);
  return (text) => context.measureText(text).width / MEASURED_SIZE_IN_PIXELS;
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

export async function writeWithFont(name: Element | null, write: () => void): Promise<void> {
  try {
    if (name != null) {
      await document.fonts.load(fontOf(name));
    }
  } finally {
    write();
  }
}

function lineElement({ baseline, ink, left, size, text }: LabelLine): SVGTextElement {
  const element = document.createElementNS(VECTOR_NAMESPACE, 'text');
  element.setAttribute('font-size', String(size));
  element.setAttribute('x', String(left));
  element.setAttribute('y', String(baseline));
  paintLine(element, ink);
  element.textContent = text;
  return element;
}

function paintLine(element: SVGTextElement, ink?: LabelInk): void {
  if (ink == null) {
    return;
  }
  const { fill, stroke, strokeWidth } = ink;
  element.setAttribute('fill', fill);
  if (stroke != null && strokeWidth != null) {
    element.setAttribute('stroke', stroke);
    element.setAttribute('stroke-width', `${String(strokeWidth)}em`);
  }
}

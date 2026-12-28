import type { LabelLine, LabelText, WidthOf } from '#source/label-name-lines';
import type { LabelShade } from '#source/label-shades';
import { labelPaint } from '#scripts/label-paint';
import { hasOrderWords, orderWords } from '#scripts/order-words';
import { vectorElement } from '#scripts/vector-element';
import { labelNameLines } from '#source/label-name-lines';
import { labelShades } from '#source/label-shades';

const MEASURED_SIZE_IN_PIXELS = 100;

export function fontOf(name: Element): string {
  const { fontFamily, fontWeight } = getComputedStyle(name);
  return `${fontWeight} ${String(MEASURED_SIZE_IN_PIXELS)}px ${fontFamily}`;
}

export function labelText(dataset: DOMStringMap): LabelText {
  return hasOrderWords() ? orderText(dataset) : exampleText(dataset);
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
    const { shade = '', shape = '' } = name.dataset;
    const lines = labelNameLines(shape, text, widthOf);
    const lineShade = labelShades.get(shade);
    name.replaceChildren(...lines.flatMap((line) => lineElements(line, lineShade)));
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

function exampleText({
  exampleClass = '',
  exampleName = '',
  exampleSchool = '',
}: DOMStringMap): LabelText {
  return { name: exampleName, school: exampleSchool, schoolClass: exampleClass };
}

function lineElements(
  { baseline, ink, left, size, text }: LabelLine,
  shade?: LabelShade,
): ReadonlyArray<SVGElement> {
  const line = vectorElement('text', [
    ['font-size', size],
    ['x', left],
    ['y', baseline],
  ]);
  line.textContent = text;
  if (ink == null) {
    return [line];
  }
  const { fill, stroke, strokeWidth } = ink;
  const fillPaint = labelPaint(fill, shade);
  line.setAttribute('fill', fillPaint.color);
  if (stroke == null || strokeWidth == null) {
    return [fillPaint.gradients, line].flat();
  }
  const strokePaint = labelPaint(stroke, shade);
  line.setAttribute('stroke', strokePaint.color);
  line.setAttribute('stroke-width', `${String(strokeWidth)}em`);
  return [fillPaint.gradients, strokePaint.gradients, line].flat();
}

function orderText({ emptyClass = '', emptyName = '', emptySchool = '' }: DOMStringMap): LabelText {
  const { name, school, schoolClass } = orderWords();
  return {
    name: name.length > 0 ? name : emptyName,
    school: school.length > 0 ? school : emptySchool,
    schoolClass: schoolClass.length > 0 ? schoolClass : emptyClass,
  };
}

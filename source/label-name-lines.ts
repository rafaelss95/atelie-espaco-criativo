import type { LabelInk, NameArea } from '#source/label-name-areas';
import { areaByShape } from '#source/label-name-areas';

export const BASELINE_RATIO = 0.367;
const EXTRA_LINE_COST = 0.15;
const HALF = 0.5;
const LANGUAGE = 'pt-BR';
const LARGEST_CLASS_RATIO = 0.95;
const LINE_STEP_RATIO = 1.02;
const SMALLEST_CLASS_RATIO = 0.6;
const brokenName = { classShare: 0.72, freeShare: 0.5, lift: 0.16 };
const wholeName = { classShare: 0.62, freeShare: 0.35, lift: 0 };

export function baselineOf(middle: number, size: number): number {
  return middle + size * BASELINE_RATIO;
}

export function labelNameLines(
  shape: string,
  text: LabelText,
  widthOf: WidthOf,
): ReadonlyArray<LabelLine> {
  const area = areaByShape.get(shape);
  if (area == null) {
    return [];
  }
  const name = printedText(text.name, area.isNameUppercase);
  const schoolClass = printedText(text.schoolClass, area.isClassUppercase);
  const { classTop, left, nameInk, nameSize, nameTop } = area;
  const { size, texts } = nameLayout(name, area, widthOf);
  const isBroken = texts.length > 1;
  const { freeShare, lift } = isBroken ? brokenName : wholeName;
  const freeRoom = schoolClass.length === 0 ? (classTop - nameTop) * freeShare : 0;
  const middle = nameTop - nameSize * lift + freeRoom;
  const nameLines = texts.map((line, index) => {
    const step = index - (texts.length - 1) * HALF;
    const lineMiddle = middle + step * size * LINE_STEP_RATIO;
    return { baseline: baselineOf(lineMiddle, size), ink: nameInk, left, size, text: line };
  });
  return [
    nameLines,
    classLines(schoolClass, area, { isBroken, size }, widthOf),
    schoolLines(area),
  ].flat();
}

export function splitName(words: ReadonlyArray<string>, lineCount: number): ReadonlyArray<string> {
  if (lineCount === 1 || words.length < lineCount) {
    return [words.join(' ')];
  }
  const splits = words
    .slice(0, words.length - lineCount + 1)
    .map((_word, index) =>
      [
        words.slice(0, index + 1).join(' '),
        splitName(words.slice(index + 1), lineCount - 1),
      ].flat(),
    );
  const [best = words] = splits.toSorted((one, other) => longestLine(one) - longestLine(other));
  return best;
}

function classLines(
  text: string,
  { brokenClassTop, classInk, classSize, classTop, left, room }: NameArea,
  { isBroken, size: nameSize }: WrittenName,
  widthOf: WidthOf,
): ReadonlyArray<LabelLine> {
  if (text.length === 0) {
    return [];
  }
  const { classShare } = isBroken ? brokenName : wholeName;
  const readableSize = Math.min(nameSize * LARGEST_CLASS_RATIO, classSize * SMALLEST_CLASS_RATIO);
  const size = Math.min(
    sizeInRoom([text], classSize, room, widthOf),
    Math.max(nameSize * classShare, readableSize),
  );
  const middle = isBroken ? brokenClassTop : classTop;
  return [{ baseline: baselineOf(middle, size), ink: classInk, left, size, text }];
}

function longestLine(lines: ReadonlyArray<string>): number {
  return Math.max(...lines.map(({ length }) => length));
}

function nameLayout(
  name: string,
  { breaks, nameSize, room }: NameArea,
  widthOf: WidthOf,
): NameLayout {
  const layouts = breaks.map(({ lineCount, size }) => {
    const texts = splitName(name.split(' '), lineCount);
    return { size: sizeInRoom(texts, size, room, widthOf), texts };
  });
  const [best = { size: nameSize, texts: [name] }] = layouts.toSorted(
    (one, other) => worthOf(other) - worthOf(one),
  );
  return best;
}

function printedText(text: string, isUppercase = false): string {
  return isUppercase ? text.toLocaleUpperCase(LANGUAGE) : text;
}

function schoolLines({ classInk, left, school }: NameArea): ReadonlyArray<LabelLine> {
  if (school == null) {
    return [];
  }
  const { middle, size, text } = school;
  return [{ baseline: baselineOf(middle, size), ink: classInk, left, size, text }];
}

function sizeInRoom(
  texts: ReadonlyArray<string>,
  size: number,
  room: number,
  widthOf: WidthOf,
): number {
  const width = Math.max(...texts.map((text) => widthOf(text)));
  return Math.min(size, room / width);
}

function worthOf({ size, texts }: NameLayout): number {
  return size / (1 + texts.length * EXTRA_LINE_COST);
}

export type LabelLine = {
  baseline: number;
  ink?: LabelInk | undefined;
  left: number;
  size: number;
  text: string;
};

export type LabelText = { name: string; schoolClass: string };

type NameLayout = { size: number; texts: ReadonlyArray<string> };

export type WidthOf = (text: string) => number;

type WrittenName = { isBroken: boolean; size: number };

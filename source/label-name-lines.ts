import type { LabelInk, NameArea, NameBreak } from '#source/label-name-areas';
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
  const { breaks, classTop, left, nameInk, nameSize, nameTop, room } = area;
  const layout = brokenLayout(name, breaks, room, widthOf);
  const isBroken = layout.texts.length > 1;
  const { freeShare, lift } = isBroken ? brokenName : wholeName;
  const freeRoom = schoolClass.length === 0 ? (classTop - nameTop) * freeShare : 0;
  return [
    linesAround(nameTop - nameSize * lift + freeRoom, layout, { ink: nameInk, left }),
    classLines(schoolClass, area, { isBroken, size: layout.size }, widthOf),
    schoolLines(printedText(text.school, area.isClassUppercase), area, widthOf),
  ].flat();
}

export function splitName(words: ReadonlyArray<string>, lineCount: number): ReadonlyArray<string> {
  if (lineCount === 1 || words.length < lineCount) {
    return [words.join(' ')];
  }
  const splitNames = words.slice(0, words.length - lineCount + 1).map((_word, index) => {
    const lines = [
      words.slice(0, index + 1).join(' '),
      splitName(words.slice(index + 1), lineCount - 1),
    ].flat();
    return { lines, longest: longestLine(lines) };
  });
  const [best] = splitNames.toSorted((one, other) => one.longest - other.longest);
  return best?.lines ?? words;
}

function brokenLayout(
  text: string,
  breaks: ReadonlyArray<NameBreak>,
  room: number,
  widthOf: WidthOf,
): TextLayout {
  const layouts = breaks.map(({ lineCount, size }) => {
    const texts = splitName(text.split(' '), lineCount);
    return { size: sizeInRoom(texts, size, room, widthOf), texts };
  });
  const [best = { size: 0, texts: [] }] = layouts.toSorted(
    (one, other) => worthOf(other) - worthOf(one),
  );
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

function linesAround(
  middle: number,
  { size, texts }: TextLayout,
  look: LineLook,
): ReadonlyArray<LabelLine> {
  return texts.map((text, index) => {
    const step = index - (texts.length - 1) * HALF;
    return {
      ...look,
      baseline: baselineOf(middle + step * size * LINE_STEP_RATIO, size),
      size,
      text,
    };
  });
}

function longestLine(lines: ReadonlyArray<string>): number {
  return Math.max(...lines.map(({ length }) => length));
}

function printedText(text: string, isUppercase = false): string {
  return isUppercase ? text.toLocaleUpperCase(LANGUAGE) : text;
}

function schoolLines(
  text: string,
  { classInk, left, room, school }: NameArea,
  widthOf: WidthOf,
): ReadonlyArray<LabelLine> {
  if (school == null || text.length === 0) {
    return [];
  }
  const layout = brokenLayout(text, school.breaks, school.room ?? room, widthOf);
  return linesAround(school.middle, layout, { ink: classInk, left });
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

function worthOf({ size, texts }: TextLayout): number {
  return size / (1 + texts.length * EXTRA_LINE_COST);
}

export type LabelLine = {
  baseline: number;
  ink?: LabelInk | undefined;
  left: number;
  size: number;
  text: string;
};

export type LabelText = { name: string; school: string; schoolClass: string };

type LineLook = { ink?: LabelInk | undefined; left: number };

type TextLayout = { size: number; texts: ReadonlyArray<string> };

export type WidthOf = (text: string) => number;

type WrittenName = { isBroken: boolean; size: number };

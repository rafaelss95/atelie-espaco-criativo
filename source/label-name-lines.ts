export const BASELINE_RATIO = 0.367;
const EXTRA_LINE_COST = 0.15;
const HALF = 0.5;
const LARGEST_CLASS_RATIO = 0.95;
const LINE_STEP_RATIO = 1.02;
const SMALLEST_CLASS_RATIO = 0.6;
const brokenName = { classShare: 0.72, freeShare: 0.5, lift: 0.16 };
const wholeName = { classShare: 0.62, freeShare: 0.35, lift: 0 };
const areaByShape = new Map<string, NameArea>([
  [
    'G',
    {
      breaks: [
        { lineCount: 1, size: 175 },
        { lineCount: 2, size: 130 },
        { lineCount: 3, size: 88 },
      ],
      brokenClassTop: 184,
      classSize: 95,
      classTop: 142,
      left: 112,
      nameSize: 175,
      nameTop: 12,
      room: 470,
    },
  ],
  [
    'M',
    {
      breaks: [
        { lineCount: 1, size: 98 },
        { lineCount: 2, size: 72 },
        { lineCount: 3, size: 49 },
      ],
      brokenClassTop: 81.5,
      classSize: 54,
      classTop: 58,
      left: 71,
      nameSize: 98,
      nameTop: -16,
      room: 288,
    },
  ],
  [
    'P',
    {
      breaks: [
        { lineCount: 1, size: 82 },
        { lineCount: 2, size: 46 },
      ],
      brokenClassTop: 48,
      classSize: 42,
      classTop: 42,
      left: 50,
      nameSize: 82,
      nameTop: -17,
      room: 320,
    },
  ],
  [
    'round',
    {
      breaks: [
        { lineCount: 1, size: 110 },
        { lineCount: 2, size: 76 },
        { lineCount: 3, size: 50 },
      ],
      brokenClassTop: 36.4,
      classSize: 54,
      classTop: 22,
      left: 0,
      nameSize: 60,
      nameTop: -56,
      room: 300,
    },
  ],
  [
    'square',
    {
      breaks: [
        { lineCount: 1, size: 110 },
        { lineCount: 2, size: 82 },
        { lineCount: 3, size: 58 },
      ],
      brokenClassTop: 42.4,
      classSize: 54,
      classTop: 28,
      left: 0,
      nameSize: 60,
      nameTop: -56,
      room: 350,
    },
  ],
]);

export function labelNameLines(
  shape: string,
  { name, schoolClass }: LabelText,
  widthOf: WidthOf,
): ReadonlyArray<LabelLine> {
  const area = areaByShape.get(shape);
  if (area == null) {
    return [];
  }
  const { brokenClassTop, classSize, classTop, left, nameSize, nameTop, room } = area;
  const { size, texts } = nameLayout(name, area, widthOf);
  const isBroken = texts.length > 1;
  const { classShare, freeShare, lift } = isBroken ? brokenName : wholeName;
  const freeRoom = schoolClass.length === 0 ? (classTop - nameTop) * freeShare : 0;
  const middle = nameTop - nameSize * lift + freeRoom;
  const nameLines = texts.map((text, index) => {
    const step = index - (texts.length - 1) * HALF;
    return lineAt(text, size, left, middle + step * size * LINE_STEP_RATIO);
  });
  if (schoolClass.length === 0) {
    return nameLines;
  }
  const readableSize = Math.min(size * LARGEST_CLASS_RATIO, classSize * SMALLEST_CLASS_RATIO);
  const classLineSize = Math.min(
    sizeInRoom([schoolClass], classSize, room, widthOf),
    Math.max(size * classShare, readableSize),
  );
  const classMiddle = isBroken ? brokenClassTop : classTop;
  return [...nameLines, lineAt(schoolClass, classLineSize, left, classMiddle)];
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

function lineAt(text: string, size: number, left: number, middle: number): LabelLine {
  return { baseline: middle + size * BASELINE_RATIO, left, size, text };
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

export type LabelLine = { baseline: number; left: number; size: number; text: string };

export type LabelText = { name: string; schoolClass: string };

type NameArea = {
  breaks: ReadonlyArray<NameBreak>;
  brokenClassTop: number;
  classSize: number;
  classTop: number;
  left: number;
  nameSize: number;
  nameTop: number;
  room: number;
};

type NameBreak = { lineCount: number; size: number };

type NameLayout = { size: number; texts: ReadonlyArray<string> };

export type WidthOf = (text: string) => number;

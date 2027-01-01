import { baselineOf, splitName } from '#source/label-name-lines';

const EXTRA_LINE_COST = 0.15;

export function letteringLines(
  text: string,
  layouts: ReadonlyArray<ReadonlyArray<LetteringSpot>>,
): ReadonlyArray<ReadonlyArray<WrittenLine>> {
  const words = text.split(' ');
  const written = layouts.map((spots) => {
    const texts = splitName(words, spots.length);
    return texts.length === spots.length ? writtenLines(texts, spots) : [];
  });
  const [best] = written
    .map((lines) => ({ lines, worth: worthOf(lines) }))
    .toSorted((one, other) => other.worth - one.worth);
  return written.map((lines) => (lines === best?.lines ? lines : []));
}

function averageOf(numbers: ReadonlyArray<number>): number {
  let total = 0;
  for (const number of numbers) {
    total += number;
  }
  return total / Math.max(1, numbers.length);
}

function sizeAt(
  index: number,
  spots: ReadonlyArray<LetteringSpot>,
  sizes: ReadonlyArray<number>,
): number {
  const limits = sizes.filter(
    (_size, place) => place <= index || spots[place]?.size === spots[index]?.size,
  );
  return Math.min(...limits);
}

function worthOf(lines: ReadonlyArray<WrittenLine>): number {
  const size = averageOf(lines.map((line) => line.size));
  return size / (1 + lines.length * EXTRA_LINE_COST);
}

function writtenLines(
  texts: ReadonlyArray<string>,
  spots: ReadonlyArray<LetteringSpot>,
): ReadonlyArray<WrittenLine> {
  const limits = spots.map(({ room, size, widthOf }, index) =>
    Math.min(size, room / widthOf(texts[index] ?? '')),
  );
  const lines = spots.map(({ middle, size }, index) => {
    const lineSize = sizeAt(index, spots, limits);
    return { middle, share: lineSize / size, size: lineSize, text: texts[index] ?? '' };
  });
  const center = averageOf(lines.map(({ middle }) => middle));
  const closeness = Math.max(...lines.map(({ share }) => share));
  return lines.map(({ middle, size, text }) => ({
    baseline: baselineOf(center + (middle - center) * closeness, size),
    size,
    text,
  }));
}

export type LetteringSpot = {
  middle: number;
  room: number;
  size: number;
  widthOf: (text: string) => number;
};

export type WrittenLine = { baseline: number; size: number; text: string };

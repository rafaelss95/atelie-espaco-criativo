import { splitName } from '#source/label-name-lines';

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
  const [best] = written.toSorted((one, other) => worthOf(other) - worthOf(one));
  return written.map((lines) => (lines === best ? lines : []));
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
  let total = 0;
  for (const { size } of lines) {
    total += size;
  }
  return total / Math.max(1, lines.length) / (1 + lines.length * EXTRA_LINE_COST);
}

function writtenLines(
  texts: ReadonlyArray<string>,
  spots: ReadonlyArray<LetteringSpot>,
): ReadonlyArray<WrittenLine> {
  const sizes = spots.map(({ room, size, widthOf }, index) =>
    Math.min(size, room / widthOf(texts[index] ?? '')),
  );
  return spots.map(({ middle, rise }, index) => {
    const size = sizeAt(index, spots, sizes);
    return { baseline: middle + size * rise, size, text: texts[index] ?? '' };
  });
}

export type LetteringSpot = {
  middle: number;
  rise: number;
  room: number;
  size: number;
  widthOf: (text: string) => number;
};

export type WrittenLine = { baseline: number; size: number; text: string };

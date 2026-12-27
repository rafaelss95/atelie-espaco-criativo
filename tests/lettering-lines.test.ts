import { expect, test } from 'vitest';
import { BASELINE_RATIO } from '#source/label-name-lines';
import { letteringLines } from '#source/lettering-lines';

const HALF = 0.5;
const ROOM = 100;
const longNames = ['Maria Eduarda Vasconcelos', 'Wenceslau'.repeat(ROOM)];
const large = { middle: 50, room: ROOM, size: 40, widthOf };
const small = { ...large, middle: 90, size: 20 };
const oneLine = [large];
const twoLines = [large, small];
const evenLines = [large, { ...large, middle: 90 }];

test('a short name keeps the size of the drawing, in one line', () => {
  expect(letteringLines('Ana', [oneLine, twoLines])).toStrictEqual([
    [{ baseline: large.middle + large.size * BASELINE_RATIO, size: large.size, text: 'Ana' }],
    [],
  ]);
});

test('a long name breaks between words when two lines keep it larger', () => {
  const [one, two] = letteringLines('Maria Eduarda Vasconcelos', [oneLine, evenLines]);
  expect(one).toStrictEqual([]);
  expect(two).toHaveLength(evenLines.length);
  expect(two?.map(({ text }) => text).join(' ')).toBe('Maria Eduarda Vasconcelos');
});

test('no line leaves its room', () => {
  for (const name of longNames) {
    for (const { size, text } of letteringLines(name, [oneLine, twoLines]).flat()) {
      expect(Math.floor(widthOf(text) * size)).toBeLessThanOrEqual(ROOM);
    }
  }
});

test('lines drawn in one size stay in one size', () => {
  const lines = letteringLines('Ana Wenceslau', [evenLines]).flat();
  expect(lines).toHaveLength(evenLines.length);
  expect(new Set(lines.map(({ size }) => size)).size).toBe(1);
});

test('lines that shrink come closer, around the same middle', () => {
  const center = (large.middle + small.middle) * HALF;
  for (const name of ['Ana Eva', 'Wenceslau Wenceslau']) {
    const lines = letteringLines(name, [evenLines]).flat();
    const size = Math.max(...lines.map((line) => line.size));
    const middles = lines.map((line) => line.baseline - line.size * BASELINE_RATIO);
    const [top, bottom] = [Math.min(...middles), Math.max(...middles)];
    expect(bottom - top).toBeCloseTo(size);
    expect((top + bottom) * HALF).toBeCloseTo(center);
  }
});

test('a small line never outgrows the line above it', () => {
  const narrow = { ...large, room: ROOM * HALF * HALF };
  const [first, second] = letteringLines('Wenceslau Ana', [[narrow, small]]).flat();
  expect(first?.size).toBeLessThan(small.size);
  expect(second?.size).toBe(first?.size);
});

test('a label with no place for the words gets none', () => {
  expect(letteringLines('Ana', [])).toStrictEqual([]);
});

test('one word writes nothing on a label drawn only for two lines', () => {
  expect(letteringLines('Ana', [twoLines])).toStrictEqual([[]]);
});

function widthOf({ length }: string): number {
  return length * HALF;
}

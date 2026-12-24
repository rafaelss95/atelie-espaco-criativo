import { expect, test } from 'vitest';
import { labelNameLines } from '#source/label-name-lines';

const LARGE_ROOM = 470;
const LARGEST_NAME_LINE_COUNT = 3;
const LETTER_WIDTH = 0.6;
const SMALL_NAME_LINE_COUNT = 2;
const longName = 'Maria Eduarda Vasconcelos de Albuquerque';
const marks = ['G', 'M', 'P'];

test('a short name takes one line above its class', () => {
  for (const mark of marks) {
    const lines = labelNameLines(mark, { name: 'Ana', schoolClass: '2º B' }, widthOf);
    expect(lines.map(({ text }) => text)).toEqual(['Ana', '2º B']);
    const [name, schoolClass] = lines;
    expect(name?.size).toBeGreaterThan(schoolClass?.size ?? 0);
    expect(name?.baseline).toBeLessThan(schoolClass?.baseline ?? 0);
  }
});

test('a long name breaks between words and keeps their order', () => {
  const [large, medium, small] = marks.map((mark) =>
    labelNameLines(mark, { name: longName, schoolClass: '' }, widthOf).map(({ text }) => text),
  );
  expect(large).toHaveLength(LARGEST_NAME_LINE_COUNT);
  expect(medium).toEqual(large);
  expect(small).toHaveLength(SMALL_NAME_LINE_COUNT);
  expect(large?.join(' ')).toBe(longName);
  expect(small?.join(' ')).toBe(longName);
});

test('no line leaves the room of its label', () => {
  const wideName = 'Wenceslau'.repeat(LARGEST_NAME_LINE_COUNT);
  for (const name of [longName, wideName]) {
    for (const { size, text } of labelNameLines('G', { name, schoolClass: wideName }, widthOf)) {
      expect(Math.floor(widthOf(text) * size)).toBeLessThanOrEqual(LARGE_ROOM);
    }
  }
});

test('a name with no class goes down to the middle of the label', () => {
  for (const name of ['Ana', longName]) {
    const [alone] = labelNameLines('M', { name, schoolClass: '' }, widthOf);
    const [together] = labelNameLines('M', { name, schoolClass: 'Jardim' }, widthOf);
    expect(alone?.baseline).toBeGreaterThan(together?.baseline ?? 0);
  }
});

test('an unknown size has no lines', () => {
  expect(labelNameLines('X', { name: 'Ana', schoolClass: '' }, widthOf)).toEqual([]);
});

function widthOf({ length }: string): number {
  return length * LETTER_WIDTH;
}

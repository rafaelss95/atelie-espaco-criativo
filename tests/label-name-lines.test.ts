import { expect, test } from 'vitest';
import { labelNameLines } from '#source/label-name-lines';

const HALF = 0.5;
const CAPITAL_RATIO = 0.73;
const LARGE_ROOM = 470;
const LARGEST_NAME_LINE_COUNT = 3;
const SMALL_NAME_LINE_COUNT = 2;
const PENCIL_EDGE = 70;
const ROUND_LABEL_EDGE = 188;
const LONG_NAME = 'Maria Eduarda Vasconcelos de Albuquerque';
const marks = ['G', 'M', 'P'];

test('a short name takes one line above its class', () => {
  for (const shape of [...marks, 'round', 'square']) {
    const lines = labelNameLines(shape, { name: 'Ana', schoolClass: '2º B' }, widthOf);
    expect(lines.map(({ text }) => text)).toStrictEqual(['Ana', '2º B']);
    const [nameSize, classSize] = lines.map(({ size }) => size);
    expect(nameSize).toBeGreaterThan(Number(classSize));
    const [nameBaseline, classBaseline] = lines.map(({ baseline }) => baseline);
    expect(nameBaseline).toBeLessThan(Number(classBaseline));
  }
});

test('a long name breaks between words and keeps their order', () => {
  const [large, medium, small] = marks.map((mark) =>
    labelNameLines(mark, { name: LONG_NAME, schoolClass: '' }, widthOf).map(({ text }) => text),
  );
  expect(large).toHaveLength(LARGEST_NAME_LINE_COUNT);
  expect(medium).toStrictEqual(large);
  expect(small).toHaveLength(SMALL_NAME_LINE_COUNT);
  expect(large?.join(' ')).toBe(LONG_NAME);
  expect(small?.join(' ')).toBe(LONG_NAME);
});

test('no line leaves the room of its label', () => {
  const wideName = 'Wenceslau'.repeat(LARGEST_NAME_LINE_COUNT);
  for (const name of [LONG_NAME, wideName]) {
    for (const { size, text } of labelNameLines('G', { name, schoolClass: wideName }, widthOf)) {
      expect(Math.floor(widthOf(text) * size)).toBeLessThanOrEqual(LARGE_ROOM);
    }
  }
});

test('a long name and its class stay inside a round label', () => {
  const lines = labelNameLines('round', { name: LONG_NAME, schoolClass: LONG_NAME }, widthOf);
  expect(lines).toHaveLength(LARGEST_NAME_LINE_COUNT + 1);
  for (const { baseline, size, text } of lines) {
    const halfWidth = widthOf(text) * size * HALF;
    for (const edge of [baseline, baseline - size * CAPITAL_RATIO]) {
      expect(Math.hypot(halfWidth, edge)).toBeLessThan(ROUND_LABEL_EDGE);
    }
  }
});

test('the class under a name of two lines stays on the label of a pencil', () => {
  const lines = labelNameLines('P', { name: LONG_NAME, schoolClass: '1º Estágio - A' }, widthOf);
  expect(lines).toHaveLength(SMALL_NAME_LINE_COUNT + 1);
  const [, lastNameLine, classLine] = lines.map(({ baseline }) => baseline);
  expect(classLine).toBeLessThan(PENCIL_EDGE);
  expect(classLine).toBeGreaterThan(Number(lastNameLine));
});

test('a name with no class goes down to the middle of the label', () => {
  for (const name of ['Ana', LONG_NAME]) {
    const [alone, together] = ['', 'Jardim'].map((schoolClass) => {
      const [line] = labelNameLines('M', { name, schoolClass }, widthOf);
      return line?.baseline;
    });
    expect(alone).toBeGreaterThan(Number(together));
  }
});

test('an unknown shape has no lines', () => {
  expect(labelNameLines('X', { name: 'Ana', schoolClass: '' }, widthOf)).toStrictEqual([]);
});

function widthOf({ length }: string): number {
  return length * HALF;
}

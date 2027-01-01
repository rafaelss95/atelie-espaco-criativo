import { expect, test } from 'vitest';
import type { LabelLine } from '#source/label-name-lines';
import { areaByShape } from '#source/label-name-areas';
import { labelNameLines } from '#source/label-name-lines';

const HALF = 0.5;
const CAPITAL_RATIO = 0.73;
const LARGE_ROOM = 470;
const LARGEST_NAME_LINE_COUNT = 3;
const SMALL_NAME_LINE_COUNT = 2;
const PENCIL_EDGE = 70;
const ROUND_LABEL_EDGE = 188;
const LINES_ABOVE_SCHOOL = 2;
const LONG_CLASS = 'Jardim de Infância II';
const LONG_NAME = 'Maria Eduarda Vasconcelos de Albuquerque';
const LONG_SCHOOL = 'Colégio Nossa Senhora de Lourdes';
const marks = ['G', 'M', 'P'];
const artShapes = [...areaByShape.keys()].filter((shape) => shape.includes('-'));
const schoolShapes = [...artShapes, 'round', 'square'];
const edgesByMark = new Map([
  ['G', { foot: 287, side: 387 }],
  ['M', { foot: 137, side: 237 }],
  ['P', { foot: 62, side: 237 }],
]);

test('a short name takes one line above its class', () => {
  for (const shape of [...marks, 'round', 'square']) {
    const lines = linesOf(shape, 'Ana', '2º B');
    expect(lines.map(({ text }) => text)).toStrictEqual(['Ana', '2º B']);
    const [nameSize, classSize] = lines.map(({ size }) => size);
    expect(nameSize).toBeGreaterThan(Number(classSize));
    const [nameBaseline, classBaseline] = lines.map(({ baseline }) => baseline);
    expect(nameBaseline).toBeLessThan(Number(classBaseline));
  }
});

test('a long name breaks between words and keeps their order', () => {
  const [largeLines, mediumLines, smallLines] = marks.map((mark) =>
    linesOf(mark, LONG_NAME, '').map(({ text }) => text),
  );
  expect(largeLines).toHaveLength(LARGEST_NAME_LINE_COUNT);
  expect(mediumLines).toStrictEqual(largeLines);
  expect(smallLines).toHaveLength(SMALL_NAME_LINE_COUNT);
  expect(largeLines?.join(' ')).toBe(LONG_NAME);
  expect(smallLines?.join(' ')).toBe(LONG_NAME);
});

test('no line leaves the room of its label', () => {
  const wideName = 'Wenceslau'.repeat(LARGEST_NAME_LINE_COUNT);
  for (const name of [LONG_NAME, wideName]) {
    for (const { size, text } of linesOf('G', name, wideName)) {
      expect(Math.floor(widthOf(text) * size)).toBeLessThanOrEqual(LARGE_ROOM);
    }
  }
});

test('a long name, its class, and its school stay inside a round label', () => {
  const words = { name: LONG_NAME, school: LONG_SCHOOL, schoolClass: LONG_NAME };
  const lines = labelNameLines('round', words, widthOf);
  expect(lines.length).toBeGreaterThan(LARGEST_NAME_LINE_COUNT + 1);
  for (const { baseline, size, text } of lines) {
    const halfWidth = widthOf(text) * size * HALF;
    for (const edge of [baseline, baseline - size * CAPITAL_RATIO]) {
      expect(Math.hypot(halfWidth, edge)).toBeLessThan(ROUND_LABEL_EDGE);
    }
  }
});

test('the class under a name of two lines stays on the label of a pencil', () => {
  const lines = linesOf('P', LONG_NAME, '1º Estágio - A');
  expect(lines).toHaveLength(SMALL_NAME_LINE_COUNT + 1);
  const [, lastNameLine, classLine] = lines.map(({ baseline }) => baseline);
  expect(classLine).toBeLessThan(PENCIL_EDGE);
  expect(classLine).toBeGreaterThan(Number(lastNameLine));
});

test('a name with no class goes down to the middle of the label', () => {
  for (const name of ['Ana', LONG_NAME]) {
    const [alone, together] = ['', 'Jardim'].map((schoolClass) => {
      const [line] = linesOf('M', name, schoolClass);
      return line?.baseline;
    });
    expect(alone).toBeGreaterThan(Number(together));
  }
});

test('the words stay on the label of every item, one line below the other', () => {
  for (const [mark, { foot, side }] of edgesByMark) {
    for (const shape of artShapes.filter((artShape) => artShape.endsWith(mark))) {
      for (const name of ['Ana', 'Maria Clara', LONG_NAME]) {
        const words = { name, school: LONG_SCHOOL, schoolClass: LONG_CLASS };
        const lines = labelNameLines(shape, words, widthOf);
        const edges = lines.flatMap(({ baseline, size }) => [
          baseline - size * CAPITAL_RATIO,
          baseline,
        ]);
        expect(edges).toStrictEqual(edges.toSorted((one, other) => one - other));
        expect(Math.max(...edges.map((edge) => Math.abs(edge)))).toBeLessThan(foot);
        const reaches = lines.map(
          ({ left, size, text }) => Math.abs(left) + widthOf(text) * size * HALF,
        );
        expect(Math.max(...reaches)).toBeLessThan(side);
      }
    }
  }
});

test('the words take the capitals and the colors of the label of their item', () => {
  const text = { name: 'Ana Clara', school: '', schoolClass: 'Jardim' };
  const lines = labelNameLines('nursery-kit-P', text, widthOf);
  expect(lines.map((line) => line.text)).toStrictEqual(['ANA CLARA', 'Jardim']);
  const plainLines = labelNameLines('P', text, widthOf);
  expect(plainLines.map((line) => line.text)).toStrictEqual(['Ana Clara', 'Jardim']);
  expect(lines.map(({ ink }) => ink)).not.toStrictEqual(plainLines.map(({ ink }) => ink));
  expect([lines, plainLines].flat().every(({ ink }) => ink != null)).toBe(true);
});

test('the school closes the label of every item, with the look of the class', () => {
  for (const shape of schoolShapes) {
    const text = { name: 'Ana', school: 'Girassol', schoolClass: 'Jardim' };
    const lines = labelNameLines(shape, text, widthOf);
    const [, classLine, schoolLine] = lines;
    expect(lines).toHaveLength(Object.keys(text).length);
    expect(schoolLine?.text).toMatch(/^girassol$/iu);
    expect(schoolLine?.ink).toStrictEqual(classLine?.ink);
    expect(schoolLine?.size).toBeLessThan(Number(classLine?.size));
  }
});

test('a long school breaks between words where one line would be too small', () => {
  const text = { name: 'Ana', school: LONG_SCHOOL, schoolClass: 'Jardim' };
  const schoolLines = labelNameLines('basic-kit-G', text, widthOf).slice(LINES_ABOVE_SCHOOL);
  expect(schoolLines.map((line) => line.text)).toStrictEqual([
    'Colégio Nossa',
    'Senhora de Lourdes',
  ]);
});

test('a label with no place for the school keeps the name and the class', () => {
  const text = { name: 'Ana', school: 'Girassol', schoolClass: 'Jardim' };
  expect(labelNameLines('G', text, widthOf).map((line) => line.text)).toStrictEqual([
    'Ana',
    'Jardim',
  ]);
});

test('an unknown shape has no lines', () => expect(linesOf('X', 'Ana', '')).toStrictEqual([]));

function linesOf(shape: string, name: string, schoolClass: string): ReadonlyArray<LabelLine> {
  return labelNameLines(shape, { name, school: '', schoolClass }, widthOf);
}

function widthOf({ length }: string): number {
  return length * HALF;
}

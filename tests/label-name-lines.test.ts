import { expect, test } from 'vitest';
import { areaByShape } from '#source/label-name-areas';
import { labelNameLines } from '#source/label-name-lines';

const HALF = 0.5;
const CAPITAL_RATIO = 0.73;
const LARGE_ROOM = 470;
const LARGEST_NAME_LINE_COUNT = 3;
const SMALL_NAME_LINE_COUNT = 2;
const PENCIL_EDGE = 70;
const ROUND_LABEL_EDGE = 188;
const LONG_CLASS = 'Jardim de Infância II';
const LONG_NAME = 'Maria Eduarda Vasconcelos de Albuquerque';
const marks = ['G', 'M', 'P'];
const artShapes = [...areaByShape.keys()].filter((shape) => shape.includes('-'));
const edgesByMark = new Map([
  ['G', { foot: 287, side: 387 }],
  ['M', { foot: 137, side: 237 }],
  ['P', { foot: 62, side: 237 }],
]);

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

test('the words stay on the label of every item, one line below the other', () => {
  for (const [mark, { foot, side }] of edgesByMark) {
    for (const shape of artShapes.filter((artShape) => artShape.endsWith(mark))) {
      for (const name of ['Ana', 'Maria Clara', LONG_NAME]) {
        const lines = labelNameLines(shape, { name, schoolClass: LONG_CLASS }, widthOf);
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
  const text = { name: 'Ana Clara', schoolClass: 'Jardim' };
  const lines = labelNameLines('nursery-kit-P', text, widthOf);
  expect(lines.map((line) => line.text)).toStrictEqual(['ANA CLARA', 'Jardim']);
  const plainLines = labelNameLines('P', text, widthOf);
  expect(plainLines.map((line) => line.text)).toStrictEqual(['Ana Clara', 'Jardim']);
  expect(lines.map(({ ink }) => ink)).not.toStrictEqual(plainLines.map(({ ink }) => ink));
  expect([lines, plainLines].flat().every(({ ink }) => ink != null)).toBe(true);
});

test('the school closes its label, with the look of the class', () => {
  const areas = [...areaByShape].filter(([, { school }]) => school != null);
  expect(areas).not.toStrictEqual([]);
  for (const [shape, { classInk, school }] of areas) {
    const lines = labelNameLines(shape, { name: 'Ana', schoolClass: 'Jardim' }, widthOf);
    expect(lines.at(-1)).toMatchObject({ ink: classInk, text: school?.text });
  }
});

test('an unknown shape has no lines', () => {
  expect(labelNameLines('X', { name: 'Ana', schoolClass: '' }, widthOf)).toStrictEqual([]);
});

function widthOf({ length }: string): number {
  return length * HALF;
}

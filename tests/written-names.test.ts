import { expect, test } from 'vitest';
import { writtenNames } from '#source/written-names';

test('each letter of a written name starts after the one before it', () => {
  const starts = writtenNames.map(({ letters }) => letters.map(({ start }) => start).join(' '));
  expect(starts).toStrictEqual(['0 64 132 156 180', '0 64 126 188']);
});

test('every letter of a written name has a stroke for the pencil', () => {
  const letters = writtenNames.flatMap((name) => name.letters);
  expect(letters).not.toHaveLength(0);
  expect(letters.filter(({ strokes }) => strokes.length === 0)).toStrictEqual([]);
});

import { expect, test } from 'vitest';
import { writtenName } from '#source/written-name';

test('each letter of the written name starts after the one before it', () => {
  const starts = writtenName.letters.map(({ start }) => start).join(' ');
  expect(starts).toBe('0 64 132 156 180');
});

test('every letter of the written name has a stroke for the pencil', () => {
  const { letters } = writtenName;
  expect(letters).not.toHaveLength(0);
  expect(letters.filter(({ strokes }) => strokes.length === 0)).toStrictEqual([]);
});

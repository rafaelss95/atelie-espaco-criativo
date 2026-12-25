import { expect, test } from 'vitest';
import { parsedJson } from '#source/api-payload';

test('reads a JSON text and ignores what is not one', () => {
  expect(parsedJson('[1]')).toStrictEqual([1]);
  expect(parsedJson('{')).toBeNull();
  expect(parsedJson(null)).toBeNull();
});

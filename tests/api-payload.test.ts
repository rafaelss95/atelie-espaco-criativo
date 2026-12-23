import { expect, test } from 'vitest';
import { parsedJson } from '#source/api-payload.ts';

test('reads a JSON text and ignores what is not one', () => {
  expect(parsedJson('[1]')).toEqual([1]);
  expect(parsedJson('{')).toBeNull();
  expect(parsedJson(null)).toBeNull();
});

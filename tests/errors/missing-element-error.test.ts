import { expect, test } from 'vitest';
import { MissingElementError } from '#source/errors/missing-element-error.ts';

test('the error of a missing element names the element', () => {
  const error = new MissingElementError('[data-part="menu"]');
  expect(error.name).toBe('MissingElementError');
  expect(error.message).toContain('[data-part="menu"]');
});

import { expect, test } from 'vitest';
import { joinedUses } from '#source/joined-uses';

test('the last use stays on the line of the word that joins it', () => {
  expect(joinedUses('Ideal para mochila e estojo.')).toBe('Ideal para mochila e\u00A0estojo.');
});

test('a single use stays as it is', () => {
  expect(joinedUses('Ideal para estojo.')).toBe('Ideal para estojo.');
});

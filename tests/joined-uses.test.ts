import { expect, test } from 'vitest';
import { joinedUses } from '#source/joined-uses';

test('the last use stays on the line of the word that joins it', () => {
  expect(joinedUses('Ideal para mochilas e estojos.')).toBe('Ideal para mochilas e\u00A0estojos.');
});

test('a single use stays as it is', () => {
  expect(joinedUses('Ideal para estojos.')).toBe('Ideal para estojos.');
});

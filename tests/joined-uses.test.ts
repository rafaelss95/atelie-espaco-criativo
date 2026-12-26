import { expect, test } from 'vitest';
import { joinedUses } from '#source/joined-uses';

test('the last use stays on the line of the word that joins it', () => {
  expect(joinedUses('Ideal para mochilas, estojos e lancheiras.')).toBe(
    'Ideal para mochilas, estojos e\u00A0lancheiras.',
  );
});

test('a single use stays as it is', () => {
  expect(joinedUses('Ideal para estojos.')).toBe('Ideal para estojos.');
});

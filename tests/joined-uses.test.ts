import { expect, test } from 'vitest';
import { joinedUses } from '#source/joined-uses';

test('the last use stays on the line of the word that joins it', () => {
  expect(joinedUses('Ideal para estojos, lancheiras e mochilas.')).toBe(
    'Ideal para estojos, lancheiras e\u00A0mochilas.',
  );
});

test('a single use stays as it is', () => {
  expect(joinedUses('Ideal para estojos.')).toBe('Ideal para estojos.');
});

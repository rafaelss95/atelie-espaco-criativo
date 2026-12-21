import { expect, test } from 'vitest';
import { previewAccent } from '#source/product-preview-colors.ts';

const NOTHING_CHOSEN = { categoryId: null, isBoyChosen: false, isGenderChosen: false, tone: null };

test('uses the chosen gender for the preview accent', () => {
  expect(previewAccent(NOTHING_CHOSEN)).toBe('var(--color-accent)');
  expect(previewAccent({ ...NOTHING_CHOSEN, isBoyChosen: true, isGenderChosen: true })).toBe(
    'var(--color-accent-boys)',
  );
  expect(previewAccent({ ...NOTHING_CHOSEN, isGenderChosen: true })).toBe(
    'var(--color-accent-girls)',
  );
});

test('keeps baptism previews gold whatever gender is chosen', () => {
  expect(previewAccent({ ...NOTHING_CHOSEN, categoryId: 'batizado', isBoyChosen: true })).toBe(
    'var(--color-accent-baptism)',
  );
});

test('falls back to the tone of the product when no gender is chosen', () => {
  expect(previewAccent({ ...NOTHING_CHOSEN, tone: 'boys' })).toBe('var(--color-accent-boys)');
  expect(previewAccent({ ...NOTHING_CHOSEN, tone: 'girls' })).toBe('var(--color-accent-girls)');
  expect(previewAccent({ ...NOTHING_CHOSEN, tone: 'other' })).toBe('var(--color-accent)');
});

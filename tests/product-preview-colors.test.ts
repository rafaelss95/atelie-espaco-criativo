import { expect, test } from 'vitest';
import { previewAccent } from '#source/product-preview-colors.ts';

const nothingChosen = { categoryId: null, isBoyChosen: false, isGenderChosen: false, tone: null };

test('uses the chosen gender for the preview accent', () => {
  expect(previewAccent(nothingChosen)).toBe('var(--color-accent-pinned)');
  expect(previewAccent({ ...nothingChosen, isBoyChosen: true, isGenderChosen: true })).toBe(
    'var(--color-accent-boys)',
  );
  expect(previewAccent({ ...nothingChosen, isGenderChosen: true })).toBe(
    'var(--color-accent-girls)',
  );
});

test('keeps baptism previews gold whatever gender is chosen', () => {
  expect(previewAccent({ ...nothingChosen, categoryId: 'batizado', isBoyChosen: true })).toBe(
    'var(--color-accent-baptism)',
  );
});

test('falls back to the tone of the product when no gender is chosen', () => {
  expect(previewAccent({ ...nothingChosen, tone: 'boys' })).toBe('var(--color-accent-boys)');
  expect(previewAccent({ ...nothingChosen, tone: 'girls' })).toBe('var(--color-accent-girls)');
  expect(previewAccent({ ...nothingChosen, tone: 'other' })).toBe('var(--color-accent-pinned)');
});

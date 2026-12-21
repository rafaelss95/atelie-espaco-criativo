import { expect, test } from 'vitest';
import { copy, formatCopyText } from '#source/copy.ts';

const MINIMUM_COPY_KEY_COUNT = 20;
const MINIMUM_TITLE_LENGTH = 10;

test('keeps the shopper facing copy in one module', () => {
  expect(copy.pages.home.title.length).toBeGreaterThan(MINIMUM_TITLE_LENGTH);
  expect(copy.pages.home.canonical.startsWith('https://')).toBe(true);
  expect(copy.pages.catalog.title.length).toBeGreaterThan(MINIMUM_TITLE_LENGTH);
  expect(Object.keys(copy.text).length).toBeGreaterThan(MINIMUM_COPY_KEY_COUNT);
});

test('formats copy templates with named parameters', () => {
  expect(formatCopyText('{count} {unit}: {count}', { count: 5, unit: 'peças' })).toBe('5 peças: 5');
  expect(formatCopyText('No parameters', {})).toBe('No parameters');
});

test('keeps a placeholder that has no parameter', () => {
  const template: string = 'Olá, {name}';
  expect(formatCopyText(template, {})).toBe('Olá, {name}');
});

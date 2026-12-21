import { expect, test } from 'vitest';
import {
  formatPersonalizationAgeLabel,
  resolvePersonalizationAgeDisplay,
  resolvePersonalizationNameDisplay,
} from '#source/personalization-preview.ts';

const placeholders = { age: 'Idade', name: 'Nome' };

test.each([
  ['', null],
  ['   ', null],
  ['ano 1', '1 ano'],
  ['ANO 2', 'Ano 2'],
  ['2 anos', '2 anos'],
  ['11', '11 anos'],
  ['texto 3', '3 anos'],
  ['texto', 'texto'],
])('formats personalization age %j', (age, expected) => {
  expect(formatPersonalizationAgeLabel(age)).toBe(expected);
});

test('uses entered personalization values and placeholders when fields are empty', () => {
  expect(resolvePersonalizationNameDisplay(' Olivia ', placeholders)).toEqual({
    isPlaceholder: false,
    text: 'Olivia',
  });
  expect(resolvePersonalizationNameDisplay('  ', placeholders)).toEqual({
    isPlaceholder: true,
    text: 'Nome',
  });
  expect(resolvePersonalizationAgeDisplay('  ', placeholders)).toEqual({
    isPlaceholder: true,
    text: 'Idade',
  });
  expect(resolvePersonalizationAgeDisplay('1', placeholders)).toEqual({
    isPlaceholder: false,
    text: '1 ano',
  });
});

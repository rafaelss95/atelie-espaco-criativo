import { expect, test } from 'vitest';
import { formatReaisDigits } from '#source/format-price.ts';

const FIVE_AND_HALF_IN_REAIS = 5.5;
const FIVE_IN_REAIS = 5;

test('formats whole reais with two decimal digits', () => {
  expect(formatReaisDigits(FIVE_IN_REAIS)).toBe('5,00');
});

test('formats fractional reais with a comma', () => {
  expect(formatReaisDigits(FIVE_AND_HALF_IN_REAIS)).toBe('5,50');
});

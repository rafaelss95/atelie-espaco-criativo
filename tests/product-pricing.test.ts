import { expect, test } from 'vitest';
import { copy } from '#source/copy.ts';
import {
  formatReaisAmount,
  formatReaisDigits,
  lineTotalInReais,
  parsePiecePriceAttribute,
  parseReaisAmount,
} from '#source/product-pricing.ts';

const THOUSANDS_IN_REAIS = 1234.5;
const TEN_PIECES = 10;
const TWO_LINES = 2;
const FIVE_AND_HALF_IN_REAIS = 5.5;
const FIVE_IN_REAIS = 5;
const LINE_TOTAL_FOR_SAMPLE_CART = 110;

test('formats whole reais with two decimal digits', () => {
  expect(formatReaisDigits(FIVE_IN_REAIS)).toBe('5,00');
});

test('formats fractional reais with a comma', () => {
  expect(formatReaisDigits(FIVE_AND_HALF_IN_REAIS)).toBe('5,50');
});

test('prefixes formatted digits for display amounts', () => {
  expect(formatReaisAmount(FIVE_AND_HALF_IN_REAIS)).toBe('R$ 5,50');
});

test('multiplies piece price by pieces and line quantity', () => {
  expect(lineTotalInReais(FIVE_AND_HALF_IN_REAIS, TEN_PIECES, TWO_LINES)).toBe(
    LINE_TOTAL_FOR_SAMPLE_CART,
  );
});

test('parses piece price attributes safely', () => {
  expect(parsePiecePriceAttribute(null)).toBeNull();
  expect(parsePiecePriceAttribute('not-a-number')).toBeNull();
  expect(parsePiecePriceAttribute('5.5')).toBe(FIVE_AND_HALF_IN_REAIS);
});

test('reads a shown price in reais', () => {
  expect(parseReaisAmount('R$ 1.234,50')).toBe(THOUSANDS_IN_REAIS);
  expect(parseReaisAmount(copy.text.madeToOrder)).toBe(0);
});

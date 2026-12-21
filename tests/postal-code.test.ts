import { expect, test } from 'vitest';
import {
  postalCodePlaceholder,
  isCompletePostalCode,
  maskPostalCode,
  postalCodeDigits,
} from '#source/postal-code.ts';

test('masks a postal code with a dash after the fifth digit', () => {
  expect(maskPostalCode('49010')).toBe('49010');
  expect(maskPostalCode('490100001')).toBe('49010-000');
  expect(maskPostalCode('49010-000')).toBe('49010-000');
});

test('tells a complete postal code from a short one', () => {
  expect(postalCodeDigits('49010-000')).toBe('49010000');
  expect(isCompletePostalCode('49010-000')).toBe(true);
  expect(isCompletePostalCode('4901')).toBe(false);
});

test('shows every digit of an empty postal code', () => {
  expect(postalCodePlaceholder).toBe('00000-000');
});

import { expect, test } from 'vitest';
import { ownerAgeInYears } from '#source/owner-age.ts';

const AGE_IN_2026 = 25;

test('the age changes at midnight of the birthday in Aracaju', () => {
  expect(ownerAgeInYears(new Date('2026-12-23T12:00:00-03:00'))).toBe(AGE_IN_2026);
  expect(ownerAgeInYears(new Date('2027-02-03T23:59:59-03:00'))).toBe(AGE_IN_2026);
  expect(ownerAgeInYears(new Date('2027-02-04T00:00:00-03:00'))).toBe(AGE_IN_2026 + 1);
  expect(ownerAgeInYears(new Date('2027-12-31T23:59:59-03:00'))).toBe(AGE_IN_2026 + 1);
});

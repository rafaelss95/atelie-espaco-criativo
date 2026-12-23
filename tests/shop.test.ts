import { expect, test } from 'vitest';
import { ownerAgeInYears, pickupSentence, shop } from '#source/shop.ts';

const AGE_BEFORE_BIRTHDAY = 25;

test('tells where and when a pickup happens', () => {
  const sentence = pickupSentence();
  expect(sentence).toContain(shop.address.condominium);
  expect(sentence).toContain('das 9h às 18h30');
  expect(sentence).toContain('hora marcada');
});

test('the age changes at midnight of the birthday in the time zone of the shop', () => {
  expect(ownerAgeInYears(new Date('2026-12-23T12:00:00-03:00'))).toBe(AGE_BEFORE_BIRTHDAY);
  expect(ownerAgeInYears(new Date('2027-02-03T23:59:59-03:00'))).toBe(AGE_BEFORE_BIRTHDAY);
  expect(ownerAgeInYears(new Date('2027-02-04T00:00:00-03:00'))).toBe(AGE_BEFORE_BIRTHDAY + 1);
  expect(ownerAgeInYears(new Date('2027-12-31T23:59:59-03:00'))).toBe(AGE_BEFORE_BIRTHDAY + 1);
});

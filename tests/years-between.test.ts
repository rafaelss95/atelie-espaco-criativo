import { calendarDateAt, calendarDateFrom } from '@rafaelss95/toolkit/parsed-date';
import { expect, test } from 'vitest';
import { ReversedDatesError } from '#source/errors/reversed-dates-error';
import { shop } from '#source/shop';
import { yearsBetween } from '#source/years-between';

const AGE_BEFORE_BIRTHDAY = 25;

test.each([
  ['2026-12-23T12:00:00-03:00', AGE_BEFORE_BIRTHDAY],
  ['2027-02-03T23:59:59-03:00', AGE_BEFORE_BIRTHDAY],
  ['2027-02-04T00:00:00-03:00', AGE_BEFORE_BIRTHDAY + 1],
  ['2027-12-31T23:59:59-03:00', AGE_BEFORE_BIRTHDAY + 1],
])('at %s the owner is %d years old in the time zone of the shop', (moment, age) => {
  const day = calendarDateAt(new Date(moment), shop.timeZone);
  expect(yearsBetween(calendarDateFrom(shop.ownerBirthDate), day)).toBe(age);
});

test.each([
  ['2024-02-29', '2025-02-28', 0],
  ['2024-02-29', '2025-03-01', 1],
  ['2025-10-09', '2026-10-08', 0],
  ['2025-10-09', '2026-10-09', 1],
  ['2026-05-01', '2026-05-01', 0],
])('from %s to %s there are %d whole years', (start, end, yearCount) => {
  expect(yearsBetween(calendarDateFrom(start), calendarDateFrom(end))).toBe(yearCount);
});

test('a start after the end is refused', () => {
  const [start, end] = [calendarDateFrom('2026-05-02'), calendarDateFrom('2026-05-01')];
  expect(() => yearsBetween(start, end)).toThrow(ReversedDatesError);
});

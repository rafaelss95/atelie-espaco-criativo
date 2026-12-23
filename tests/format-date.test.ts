import { expect, test } from 'vitest';
import { DateFormat, formatDate } from '#source/format-date.ts';

const LATE_EVENING = new Date('2026-12-05T23:30:00-03:00');

test('formats a short date by default', () => {
  expect(formatDate(LATE_EVENING)).toBe('05/12/2026');
});

test('formats a short date', () => {
  expect(formatDate(LATE_EVENING, DateFormat.SHORT)).toBe('05/12/2026');
});

test('formats a long date with the name of the month', () => {
  expect(formatDate(LATE_EVENING, DateFormat.LONG)).toBe('5 de dezembro de 2026');
});

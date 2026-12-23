import { expect, test } from 'vitest';
import { DateFormat, formatDate } from '#source/format-date.ts';

const LATE_EVENING = new Date('2026-12-05T23:30:00-03:00');

test('a date is short unless the long format is asked for', () => {
  expect(formatDate(LATE_EVENING)).toBe('05/12/2026');
  expect(formatDate(LATE_EVENING, DateFormat.SHORT)).toBe('05/12/2026');
  expect(formatDate(LATE_EVENING, DateFormat.LONG)).toBe('5 de dezembro de 2026');
});

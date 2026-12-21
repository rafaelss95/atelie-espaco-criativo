import { expect, test } from 'vitest';
import { copy } from '#source/copy.ts';
import { eventDateProblem, formatEventDate, maskEventDate } from '#source/event-date.ts';

test('masks the typed digits as a day, a month and a year', () => {
  expect(maskEventDate('1')).toBe('1');
  expect(maskEventDate('10')).toBe('10');
  expect(maskEventDate('100')).toBe('10/0');
  expect(maskEventDate('10022027')).toBe('10/02/2027');
  expect(maskEventDate('1002202799')).toBe('10/02/2027');
});

test('adds a leading zero when the first digit cannot start a day or a month', () => {
  expect(maskEventDate('5')).toBe('05');
  expect(maskEventDate('052')).toBe('05/02');
});

test('keeps the day and the month inside the calendar', () => {
  expect(maskEventDate('00')).toBe('01');
  expect(maskEventDate('39')).toBe('31');
  expect(maskEventDate('3113')).toBe('31/12');
  expect(maskEventDate('1000')).toBe('10/01');
});

test('explains what is wrong with a typed event date', () => {
  expect(eventDateProblem('')).toBeNull();
  expect(eventDateProblem('10/02/2027')).toBeNull();
  expect(eventDateProblem('10/02')).toBe(copy.text.eventDateFormatHint);
  expect(eventDateProblem('31/02/2027')).toBe(copy.text.eventDateDayMonthHint);
  expect(eventDateProblem('10/13/2027')).toBe(copy.text.eventDateDayMonthHint);
  expect(eventDateProblem('00/12/2027')).toBe(copy.text.eventDateDayMonthHint);
});

test('shows a saved event date as day, month and year', () => {
  expect(formatEventDate('2027-02-10')).toBe('10/02/2027');
  expect(formatEventDate('10/02/2027')).toBe('10/02/2027');
  expect(formatEventDate('amanhã')).toBe('amanhã');
});

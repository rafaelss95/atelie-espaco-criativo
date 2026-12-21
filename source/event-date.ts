import { copy } from '#source/copy.ts';

const DATE_PART_LENGTH = 2;
const EVENT_DATE_DIGIT_COUNT = 8;
const EVENT_DATE_LENGTH = 10;
const FIRST_DAY_DIGIT_LIMIT = '3';
const FIRST_MONTH_DIGIT_LIMIT = '1';
const ISO_DATE_PATTERN = /^(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})$/u;
const LAST_DAY_NUMBER = 31;
const LAST_MONTH_NUMBER = 12;
const SHOWN_DATE_PATTERN = /^(?<day>\d{2})\/(?<month>\d{2})\/(?<year>\d{4})$/u;
const YEAR_END = 6;

export function eventDateProblem(text: string): string | null {
  if (text.length === 0) {
    return null;
  }
  const { day = '', month = '', year = '' } = SHOWN_DATE_PATTERN.exec(text)?.groups ?? {};
  if (day.length === 0) {
    return copy.text.eventDateFormatHint;
  }
  return isCalendarDay(Number(year), Number(month), Number(day))
    ? null
    : copy.text.eventDateDayMonthHint;
}

export function formatEventDate(text: string): string {
  if (SHOWN_DATE_PATTERN.test(text)) {
    return text;
  }
  const { day, month, year } = ISO_DATE_PATTERN.exec(text)?.groups ?? {};
  if (day == null || month == null || year == null) {
    return text;
  }
  return `${day}/${month}/${year}`;
}

export function maskEventDate(text: string): string {
  const digits = withLeadingZero(
    text.replaceAll(/\D/gu, '').slice(0, EVENT_DATE_DIGIT_COUNT),
    FIRST_DAY_DIGIT_LIMIT,
  );
  const day = clampedDatePart(digits.slice(0, DATE_PART_LENGTH), LAST_DAY_NUMBER);
  const rest = withLeadingZero(digits.slice(DATE_PART_LENGTH), FIRST_MONTH_DIGIT_LIMIT);
  const month = clampedDatePart(rest.slice(0, DATE_PART_LENGTH), LAST_MONTH_NUMBER);
  const year = rest.slice(DATE_PART_LENGTH, YEAR_END);
  let masked = day;
  if (month.length > 0 || digits.length > DATE_PART_LENGTH) {
    masked += `/${month}`;
  }
  if (year.length > 0 || rest.length > DATE_PART_LENGTH) {
    masked += `/${year}`;
  }
  return masked.slice(0, EVENT_DATE_LENGTH);
}

function clampedDatePart(part: string, lastNumber: number): string {
  if (part.length < DATE_PART_LENGTH) {
    return part;
  }
  const value = Number(part);
  if (value < 1) {
    return '01';
  }
  return value > lastNumber ? String(lastNumber) : part;
}

function isCalendarDay(year: number, month: number, day: number): boolean {
  return month >= 1 && month <= LAST_MONTH_NUMBER && day >= 1 && day <= lastDayOfMonth(year, month);
}

function lastDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function withLeadingZero(digits: string, firstDigitLimit: string): string {
  const [firstDigit = ''] = digits;
  return firstDigit > firstDigitLimit ? `0${digits}` : digits;
}

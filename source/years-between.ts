import type { CalendarDate } from '@rafaelss95/toolkit/parsed-date';
import { ReversedDatesError } from '#source/errors/reversed-dates-error';

export function yearsBetween(start: CalendarDate, end: CalendarDate): number {
  const isBeforeAnniversary =
    end.month < start.month || (end.month === start.month && end.day < start.day);
  const yearCount = end.year - start.year - (isBeforeAnniversary ? 1 : 0);
  if (yearCount < 0) {
    throw new ReversedDatesError(start.year, end.year);
  }
  return yearCount;
}

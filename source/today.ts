import type { CalendarDate } from '@rafaelss95/toolkit/parsed-date';
import { calendarDateAt } from '@rafaelss95/toolkit/parsed-date';
import { shop } from '#source/shop';

export function today(): CalendarDate {
  return calendarDateAt(new Date(), shop.timeZone);
}

import { afterEach, expect, test, vi } from 'vitest';
import { today } from '#source/today';

afterEach(() => {
  vi.useRealTimers();
});

test('today is the day in the time zone of the shop', () => {
  vi.useFakeTimers({ now: new Date('2026-12-26T02:59:59Z') });
  expect(today()).toStrictEqual({ day: 25, month: 12, year: 2026 });
});

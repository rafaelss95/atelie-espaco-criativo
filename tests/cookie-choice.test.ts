import { expect, test } from 'vitest';
import { CookieChoice, cookieChoiceFrom } from '#source/cookie-choice.ts';

test('reads only the known answers', () => {
  expect(cookieChoiceFrom(CookieChoice.ACCEPTED)).toBe(CookieChoice.ACCEPTED);
  expect(cookieChoiceFrom(CookieChoice.REFUSED)).toBe(CookieChoice.REFUSED);
  for (const value of [null, '', 'later']) {
    expect(cookieChoiceFrom(value)).toBeNull();
  }
});

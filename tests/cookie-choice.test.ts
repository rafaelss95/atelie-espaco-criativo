import { expect, test } from 'vitest';
import { CookieChoice, cookieChoiceFrom } from '#source/cookie-choice.ts';

test.each(Object.values(CookieChoice))('reads the saved answer %s', (choice) => {
  expect(cookieChoiceFrom(choice)).toBe(choice);
});

test.each([null, '', 'later'])('reads no answer from %j', (value) => {
  expect(cookieChoiceFrom(value)).toBeNull();
});

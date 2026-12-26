export const COOKIE_CHOICE_STORAGE_KEY = 'atelie-cookie-choice';

export enum CookieChoice {
  ACCEPTED = 'accepted',
  REFUSED = 'refused',
}

export function cookieChoiceFrom(value: string | null): CookieChoice | null {
  return Object.values(CookieChoice).find((choice) => choice === value) ?? null;
}

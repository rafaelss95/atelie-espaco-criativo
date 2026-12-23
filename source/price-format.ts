const CENTS_PER_REAL = 100;
const CENT_DIGIT_COUNT = 2;

export function formatReaisDigits(value: number): string {
  const cents = Math.round(value * CENTS_PER_REAL);
  const whole = Math.floor(Math.abs(cents) / CENTS_PER_REAL);
  const fraction = Math.abs(cents) % CENTS_PER_REAL;
  return `${String(whole)},${String(fraction).padStart(CENT_DIGIT_COUNT, '0')}`;
}

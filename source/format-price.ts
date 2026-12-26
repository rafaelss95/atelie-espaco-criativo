const CENT_DIGIT_COUNT = 2;

export function formatReaisDigits(value: number): string {
  return value.toFixed(CENT_DIGIT_COUNT).replace('.', ',');
}

export const POSTAL_CODE_DIGIT_COUNT = 8;
const POSTAL_CODE_PREFIX_LENGTH = 5;
export const postalCodePlaceholder = maskPostalCode('0'.repeat(POSTAL_CODE_DIGIT_COUNT));

export function isCompletePostalCode(text: string): boolean {
  return postalCodeDigits(text).length === POSTAL_CODE_DIGIT_COUNT;
}

export function maskPostalCode(text: string): string {
  const digits = postalCodeDigits(text).slice(0, POSTAL_CODE_DIGIT_COUNT);
  if (digits.length <= POSTAL_CODE_PREFIX_LENGTH) {
    return digits;
  }
  return `${digits.slice(0, POSTAL_CODE_PREFIX_LENGTH)}-${digits.slice(POSTAL_CODE_PREFIX_LENGTH)}`;
}

export function postalCodeDigits(text: string): string {
  return text.replaceAll(/\D/gu, '');
}

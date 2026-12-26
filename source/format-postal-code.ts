const POSTAL_CODE_PATTERN = /^(\d{5})(\d{3})$/u;

export function formatPostalCode(value: string): string {
  return value.replace(POSTAL_CODE_PATTERN, '$1-$2');
}

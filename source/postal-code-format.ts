export function formatPostalCode(value: string): string {
  return value.replace(/^(\d{5})(\d{3})$/u, '$1-$2');
}

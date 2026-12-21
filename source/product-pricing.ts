const CATALOG_DEFAULT_PIECES = 10;
const CENTS_PER_REAL = 100;
const CENT_DIGIT_COUNT = 2;
const REAL_PREFIX = 'R$ ';
export const catalogDefaultPieces = CATALOG_DEFAULT_PIECES;
export function formatReaisDigits(value: number): string {
  const cents = Math.round(value * CENTS_PER_REAL);
  const whole = Math.floor(Math.abs(cents) / CENTS_PER_REAL);
  const fraction = Math.abs(cents) % CENTS_PER_REAL;
  return `${whole},${String(fraction).padStart(CENT_DIGIT_COUNT, '0')}`;
}

export function formatReaisAmount(value: number): string {
  return REAL_PREFIX + formatReaisDigits(value);
}

export function parseReaisAmount(text: string): number {
  const value = Number(
    text
      .replaceAll(/[^\d,.-]/gu, '')
      .replaceAll('.', '')
      .replace(',', '.'),
  );
  return Number.isFinite(value) ? value : 0;
}

export function lineTotalInReais(piecePrice: number, pieces: number, lineQuantity: number): number {
  return piecePrice * pieces * lineQuantity;
}

export function parsePiecePriceAttribute(value: string | null): number | null {
  if (value == null || value.length === 0) {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

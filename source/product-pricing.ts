const CATALOG_DEFAULT_PIECES = 10;
const CENTS_PER_REAL = 100;
const CENT_DIGIT_COUNT = 2;
const REAL_PREFIX = "R$ ";
export const catalogDefaultPieces = CATALOG_DEFAULT_PIECES;
export const piecePriceBySlug = {
  "caixa-padrinhos-batizado": 69,
  caixinhas: 5.5,
  cofrinho: 5.5,
  "combo-mesa-meninos": 5.9,
  "filtros-instagram": 29,
  "kit-cha-revelacao": 5.5,
  "kit-cineminha": 19.9,
  "kit-de-colorir": 9.5,
  "kit-diversao-balde": 31.5,
  "kit-festa-aventura-meninos": 5.5,
  "kit-festa-luxo-meninas": 5.5,
  "kit-lembrancinhas-batizado": 5.5,
  "kit-montagem-facil": 5.5,
  "kit-sacolinhas-meninas": 7.5,
  "lousa-magica": 15.5,
  "saquinho-ziplock": 8,
  "super-kit-festa": 5.9,
  tubete: 4,
} as const;

export type ProductSlug = keyof typeof piecePriceBySlug;

export function formatReaisDigits(value: number): string {
  const cents = Math.round(value * CENTS_PER_REAL);
  const whole = Math.floor(Math.abs(cents) / CENTS_PER_REAL);
  const fraction = Math.abs(cents) % CENTS_PER_REAL;
  if (fraction === 0) {
    return String(whole);
  }
  return `${whole},${String(fraction).padStart(CENT_DIGIT_COUNT, "0")}`;
}

export function formatReaisAmount(value: number): string {
  return REAL_PREFIX + formatReaisDigits(value);
}

export function lineTotalInReais(piecePrice: number, pieces: number, lineQuantity: number): number {
  return piecePrice * pieces * lineQuantity;
}

export function parsePiecePriceAttribute(value: string | null): number | null {
  if (!value) {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

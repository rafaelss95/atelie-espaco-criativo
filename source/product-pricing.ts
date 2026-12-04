import { productIdForRouteSlug } from "#source/products.ts";

const CATALOG_DEFAULT_PIECES = 10;
const CENTS_PER_REAL = 100;
const CENT_DIGIT_COUNT = 2;
const REAL_PREFIX = "R$ ";
export const catalogDefaultPieces = CATALOG_DEFAULT_PIECES;
export const piecePriceByProductId = {
  baptismFavorsKit: 5.5,
  baptismGodparentsBox: 69,
  boysAdventureKit: 5.5,
  boysTableCombo: 5.9,
  bucketKit: 31.5,
  coloringKit: 9.5,
  easyAssemblyKit: 5.5,
  genderRevealKit: 5.5,
  girlsBagsKit: 7.5,
  girlsLuxuryKit: 5.5,
  instagramFilters: 29,
  magicSlate: 15.5,
  miniCinemaKit: 19.9,
  partyTube: 4,
  piggyBank: 5.5,
  smallBoxes: 5.5,
  superPartyKit: 5.9,
  ziplockBag: 8,
} as const;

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

export function piecePriceForRouteSlug(routeSlug: string): number | null {
  const productId = productIdForRouteSlug(routeSlug);
  if (productId === null) {
    return null;
  }
  return piecePriceByProductId[productId];
}

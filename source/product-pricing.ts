import { productIdForRouteSlug } from "#source/products.ts";

const CATALOG_DEFAULT_PIECES = 10;
const CENTS_PER_REAL = 100;
const CENT_DIGIT_COUNT = 2;
const REAL_PREFIX = "R$ ";
const PIECE_PRICE_FOUR_IN_REAIS = 4;
const PIECE_PRICE_FIVE_AND_A_HALF_IN_REAIS = 5.5;
const PIECE_PRICE_FIVE_AND_NINE_IN_REAIS = 5.9;
const PIECE_PRICE_SEVEN_AND_A_HALF_IN_REAIS = 7.5;
const PIECE_PRICE_EIGHT_IN_REAIS = 8;
const PIECE_PRICE_NINE_AND_A_HALF_IN_REAIS = 9.5;
const PIECE_PRICE_FIFTEEN_AND_A_HALF_IN_REAIS = 15.5;
const PIECE_PRICE_NINETEEN_AND_NINE_IN_REAIS = 19.9;
const PIECE_PRICE_TWENTY_NINE_IN_REAIS = 29;
const PIECE_PRICE_THIRTY_ONE_AND_A_HALF_IN_REAIS = 31.5;
const PIECE_PRICE_SIXTY_NINE_IN_REAIS = 69;
export const catalogDefaultPieces = CATALOG_DEFAULT_PIECES;
export const piecePriceByProductId = {
  baptismFavorsKit: PIECE_PRICE_FIVE_AND_A_HALF_IN_REAIS,
  baptismGodparentsBox: PIECE_PRICE_SIXTY_NINE_IN_REAIS,
  boysAdventureKit: PIECE_PRICE_FIVE_AND_A_HALF_IN_REAIS,
  boysTableCombo: PIECE_PRICE_FIVE_AND_NINE_IN_REAIS,
  bucketKit: PIECE_PRICE_THIRTY_ONE_AND_A_HALF_IN_REAIS,
  coloringKit: PIECE_PRICE_NINE_AND_A_HALF_IN_REAIS,
  easyAssemblyKit: PIECE_PRICE_FIVE_AND_A_HALF_IN_REAIS,
  genderRevealKit: PIECE_PRICE_FIVE_AND_A_HALF_IN_REAIS,
  girlsBagsKit: PIECE_PRICE_SEVEN_AND_A_HALF_IN_REAIS,
  girlsLuxuryKit: PIECE_PRICE_FIVE_AND_A_HALF_IN_REAIS,
  instagramFilters: PIECE_PRICE_TWENTY_NINE_IN_REAIS,
  magicSlate: PIECE_PRICE_FIFTEEN_AND_A_HALF_IN_REAIS,
  miniCinemaKit: PIECE_PRICE_NINETEEN_AND_NINE_IN_REAIS,
  partyTube: PIECE_PRICE_FOUR_IN_REAIS,
  piggyBank: PIECE_PRICE_FIVE_AND_A_HALF_IN_REAIS,
  smallBoxes: PIECE_PRICE_FIVE_AND_A_HALF_IN_REAIS,
  superPartyKit: PIECE_PRICE_FIVE_AND_NINE_IN_REAIS,
  ziplockBag: PIECE_PRICE_EIGHT_IN_REAIS,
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

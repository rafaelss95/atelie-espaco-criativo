import type { ProductId } from "#source/products.ts";

export const homeHighlightedProductIds = [
  "baptismFavorsKit",
  "boysAdventureKit",
  "girlsBagsKit",
  "girlsLuxuryKit",
] as const satisfies readonly ProductId[];

export type HomeHighlightedProductId = (typeof homeHighlightedProductIds)[number];

export const homeHighlightedProductTitleKey = {
  baptismFavorsKit: "baptismKeepsakesTitle",
  boysAdventureKit: "adventurePartyKitTitle",
  girlsBagsKit: "partyBagsKitTitle",
  girlsLuxuryKit: "luxuryPartyKitTitle",
} as const satisfies Record<HomeHighlightedProductId, string>;

export const homeHighlightedProductImageAltKey = {
  baptismFavorsKit: "baptismKitCarouselImageAlt",
  boysAdventureKit: "superPartyKitImageAlt",
  girlsBagsKit: "littleBoxesImageAlt",
  girlsLuxuryKit: "luxuryBoxIllustrationAlt",
} as const satisfies Record<HomeHighlightedProductId, string>;

export const homeHighlightedProductTone = {
  baptismFavorsKit: "baptism",
  boysAdventureKit: "boys",
  girlsBagsKit: "girls",
  girlsLuxuryKit: "girls",
} as const satisfies Record<HomeHighlightedProductId, string>;

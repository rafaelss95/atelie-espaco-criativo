export enum ProductIdValue {
  BAPTISM_FAVORS_KIT = "baptismFavorsKit",
  BAPTISM_GODPARENTS_BOX = "baptismGodparentsBox",
  BOYS_ADVENTURE_KIT = "boysAdventureKit",
  BOYS_TABLE_COMBO = "boysTableCombo",
  BUCKET_KIT = "bucketKit",
  COLORING_KIT = "coloringKit",
  EASY_ASSEMBLY_KIT = "easyAssemblyKit",
  GENDER_REVEAL_KIT = "genderRevealKit",
  GIRLS_BAGS_KIT = "girlsBagsKit",
  GIRLS_LUXURY_KIT = "girlsLuxuryKit",
  INSTAGRAM_FILTERS = "instagramFilters",
  MAGIC_SLATE = "magicSlate",
  MINI_CINEMA_KIT = "miniCinemaKit",
  PARTY_TUBE = "partyTube",
  PIGGY_BANK = "piggyBank",
  SMALL_BOXES = "smallBoxes",
  SUPER_PARTY_KIT = "superPartyKit",
  ZIPLOCK_BAG = "ziplockBag",
}

export type ProductId = `${ProductIdValue}`;

export type ProductRouteSlug = string;

export type ProductRecord = {
  categoryId: string;
  dimensionsInCentimeters: ProductDimensions;
  id: ProductId;
  images: readonly ProductImage[];
  pagePath: string;
  piecePriceInReais: number;
  routeSlug: string;
  weightInGramsPerPiece: number;
};

export type ProductDimensions = {
  height: number;
  length: number;
  width: number;
};

export type ProductImage = { alt: string; src: string };

export type ProductShippingData = {
  dimensionsInCentimeters: ProductDimensions;
  insuranceValueInReais: number;
  weightInGrams: number;
};

const API_REQUEST_DELAY_IN_MILLISECONDS = 450;
const inlineProductRecords: readonly ProductRecord[] = [
  {
    categoryId: "batizado",
    dimensionsInCentimeters: { height: 12, length: 8, width: 1 },
    id: ProductIdValue.BAPTISM_FAVORS_KIT,
    images: [{ alt: "Imagem do produto", src: "/assets/products/05-baptism-kit.svg" }],
    pagePath: "/produtos/kit-lembrancinhas-batizado",
    piecePriceInReais: 5.5,
    routeSlug: "kit-lembrancinhas-batizado",
    weightInGramsPerPiece: 24,
  },
  {
    categoryId: "batizado",
    dimensionsInCentimeters: { height: 24, length: 18, width: 6 },
    id: ProductIdValue.BAPTISM_GODPARENTS_BOX,
    images: [{ alt: "Imagem do produto", src: "/assets/products/06-baptism-godparents.svg" }],
    pagePath: "/produtos/caixa-padrinhos-batizado",
    piecePriceInReais: 69,
    routeSlug: "caixa-padrinhos-batizado",
    weightInGramsPerPiece: 260,
  },
  {
    categoryId: "aniversario",
    dimensionsInCentimeters: { height: 14, length: 9, width: 1 },
    id: ProductIdValue.BOYS_ADVENTURE_KIT,
    images: [{ alt: "Imagem do produto", src: "/assets/products/03-boys-adventure.svg" }],
    pagePath: "/produtos/kit-festa-aventura-meninos",
    piecePriceInReais: 5.5,
    routeSlug: "kit-festa-aventura-meninos",
    weightInGramsPerPiece: 36,
  },
  {
    categoryId: "aniversario",
    dimensionsInCentimeters: { height: 12, length: 10, width: 1 },
    id: ProductIdValue.BOYS_TABLE_COMBO,
    images: [{ alt: "Imagem do produto", src: "/assets/products/04-boys-combo.svg" }],
    pagePath: "/produtos/combo-mesa-meninos",
    piecePriceInReais: 5.9,
    routeSlug: "combo-mesa-meninos",
    weightInGramsPerPiece: 42,
  },
  {
    categoryId: "lembrancinhas",
    dimensionsInCentimeters: { height: 16, length: 12, width: 12 },
    id: ProductIdValue.BUCKET_KIT,
    images: [{ alt: "Imagem do produto", src: "/assets/products/14-bucket.svg" }],
    pagePath: "/produtos/kit-diversao-balde",
    piecePriceInReais: 31.5,
    routeSlug: "kit-diversao-balde",
    weightInGramsPerPiece: 180,
  },
  {
    categoryId: "lembrancinhas",
    dimensionsInCentimeters: { height: 18, length: 12, width: 2 },
    id: ProductIdValue.COLORING_KIT,
    images: [{ alt: "Imagem do produto", src: "/assets/products/18-coloring-kit.svg" }],
    pagePath: "/produtos/kit-de-colorir",
    piecePriceInReais: 9.5,
    routeSlug: "kit-de-colorir",
    weightInGramsPerPiece: 80,
  },
  {
    categoryId: "kit-montagem",
    dimensionsInCentimeters: { height: 10, length: 8, width: 1 },
    id: ProductIdValue.EASY_ASSEMBLY_KIT,
    images: [{ alt: "Imagem do produto", src: "/assets/products/08-assembly-kit.svg" }],
    pagePath: "/produtos/kit-montagem-facil",
    piecePriceInReais: 5.5,
    routeSlug: "kit-montagem-facil",
    weightInGramsPerPiece: 20,
  },
  {
    categoryId: "cha-revelacao",
    dimensionsInCentimeters: { height: 13, length: 9, width: 1 },
    id: ProductIdValue.GENDER_REVEAL_KIT,
    images: [{ alt: "Imagem do produto", src: "/assets/products/07-gender-reveal.svg" }],
    pagePath: "/produtos/kit-cha-revelacao",
    piecePriceInReais: 5.5,
    routeSlug: "kit-cha-revelacao",
    weightInGramsPerPiece: 34,
  },
  {
    categoryId: "aniversario",
    dimensionsInCentimeters: { height: 18, length: 12, width: 1 },
    id: ProductIdValue.GIRLS_BAGS_KIT,
    images: [{ alt: "Imagem do produto", src: "/assets/products/02-girls-bags.svg" }],
    pagePath: "/produtos/kit-sacolinhas-meninas",
    piecePriceInReais: 7.5,
    routeSlug: "kit-sacolinhas-meninas",
    weightInGramsPerPiece: 30,
  },
  {
    categoryId: "aniversario",
    dimensionsInCentimeters: { height: 15, length: 10, width: 2 },
    id: ProductIdValue.GIRLS_LUXURY_KIT,
    images: [{ alt: "Imagem do produto", src: "/assets/products/01-girls-luxury-kit.svg" }],
    pagePath: "/produtos/kit-festa-luxo-meninas",
    piecePriceInReais: 5.5,
    routeSlug: "kit-festa-luxo-meninas",
    weightInGramsPerPiece: 55,
  },
  {
    categoryId: "lembrancinhas",
    dimensionsInCentimeters: { height: 10, length: 8, width: 1 },
    id: ProductIdValue.INSTAGRAM_FILTERS,
    images: [{ alt: "Imagem do produto", src: "/assets/products/16-filters.svg" }],
    pagePath: "/produtos/filtros-instagram",
    piecePriceInReais: 29,
    routeSlug: "filtros-instagram",
    weightInGramsPerPiece: 5,
  },
  {
    categoryId: "lembrancinhas",
    dimensionsInCentimeters: { height: 14, length: 10, width: 2 },
    id: ProductIdValue.MAGIC_SLATE,
    images: [{ alt: "Imagem do produto", src: "/assets/products/12-magic-slate.svg" }],
    pagePath: "/produtos/lousa-magica",
    piecePriceInReais: 15.5,
    routeSlug: "lousa-magica",
    weightInGramsPerPiece: 150,
  },
  {
    categoryId: "lembrancinhas",
    dimensionsInCentimeters: { height: 12, length: 10, width: 2 },
    id: ProductIdValue.MINI_CINEMA_KIT,
    images: [{ alt: "Imagem do produto", src: "/assets/products/10-mini-cinema.svg" }],
    pagePath: "/produtos/kit-cineminha",
    piecePriceInReais: 19.9,
    routeSlug: "kit-cineminha",
    weightInGramsPerPiece: 72,
  },
  {
    categoryId: "lembrancinhas",
    dimensionsInCentimeters: { height: 12, length: 3, width: 3 },
    id: ProductIdValue.PARTY_TUBE,
    images: [{ alt: "Imagem do produto", src: "/assets/products/13-party-tube.svg" }],
    pagePath: "/produtos/tubete",
    piecePriceInReais: 4,
    routeSlug: "tubete",
    weightInGramsPerPiece: 18,
  },
  {
    categoryId: "lembrancinhas",
    dimensionsInCentimeters: { height: 9, length: 8, width: 8 },
    id: ProductIdValue.PIGGY_BANK,
    images: [{ alt: "Imagem do produto", src: "/assets/products/17-piggy-bank.svg" }],
    pagePath: "/produtos/cofrinho",
    piecePriceInReais: 5.5,
    routeSlug: "cofrinho",
    weightInGramsPerPiece: 48,
  },
  {
    categoryId: "lembrancinhas",
    dimensionsInCentimeters: { height: 8, length: 8, width: 1 },
    id: ProductIdValue.SMALL_BOXES,
    images: [{ alt: "Imagem do produto", src: "/assets/products/15-small-boxes.svg" }],
    pagePath: "/produtos/caixinhas",
    piecePriceInReais: 5.5,
    routeSlug: "caixinhas",
    weightInGramsPerPiece: 22,
  },
  {
    categoryId: "aniversario",
    dimensionsInCentimeters: { height: 16, length: 12, width: 2 },
    id: ProductIdValue.SUPER_PARTY_KIT,
    images: [{ alt: "Imagem do produto", src: "/assets/products/09-super-kit.svg" }],
    pagePath: "/produtos/super-kit-festa",
    piecePriceInReais: 5.9,
    routeSlug: "super-kit-festa",
    weightInGramsPerPiece: 68,
  },
  {
    categoryId: "lembrancinhas",
    dimensionsInCentimeters: { height: 12, length: 8, width: 1 },
    id: ProductIdValue.ZIPLOCK_BAG,
    images: [{ alt: "Imagem do produto", src: "/assets/products/11-ziplock.svg" }],
    pagePath: "/produtos/saquinho-ziplock",
    piecePriceInReais: 8,
    routeSlug: "saquinho-ziplock",
    weightInGramsPerPiece: 16,
  },
];

export const productRouteSlugById = Object.fromEntries(
  inlineProductRecords.map((product) => [product.id, product.routeSlug]),
) as Record<ProductId, string>;

export const productImageAssetById = Object.fromEntries(
  inlineProductRecords.map((product) => [product.id, product.images[0]?.src ?? ""]),
) as Record<ProductId, string>;

export const piecePriceByProductId = Object.fromEntries(
  inlineProductRecords.map((product) => [product.id, product.piecePriceInReais]),
) as Record<ProductId, number>;

export const productWeightInGramsPerPieceById = Object.fromEntries(
  inlineProductRecords.map((product) => [product.id, product.weightInGramsPerPiece]),
) as Record<ProductId, number>;

export const productShippingDataById = Object.fromEntries(
  inlineProductRecords.map((product) => [
    product.id,
    {
      dimensionsInCentimeters: product.dimensionsInCentimeters,
      insuranceValueInReais: product.piecePriceInReais,
      weightInGrams: product.weightInGramsPerPiece,
    },
  ]),
) as Record<ProductId, ProductShippingData>;

export const catalogCategoryByProductId = Object.fromEntries(
  inlineProductRecords.map((product) => [product.id, product.categoryId]),
) as Record<ProductId, string>;

export function productIdForRouteSlug(routeSlug: string): ProductId | null {
  const product = inlineProductRecords.find((entry) => entry.routeSlug === routeSlug);
  return product?.id ?? null;
}

export function productCanonicalPagePath(productId: ProductId): string {
  return `/produtos/${productRouteSlugById[productId]}`;
}

export function productPagePath(productId: ProductId): string {
  return productCanonicalPagePath(productId);
}

export async function getProducts(): Promise<readonly ProductRecord[]> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, API_REQUEST_DELAY_IN_MILLISECONDS);
  });
  return inlineProductRecords;
}

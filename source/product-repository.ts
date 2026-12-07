export type ProductId =
  | "baptismFavorsKit"
  | "baptismGodparentsBox"
  | "boysAdventureKit"
  | "boysTableCombo"
  | "bucketKit"
  | "coloringKit"
  | "easyAssemblyKit"
  | "genderRevealKit"
  | "girlsBagsKit"
  | "girlsLuxuryKit"
  | "instagramFilters"
  | "magicSlate"
  | "miniCinemaKit"
  | "partyTube"
  | "piggyBank"
  | "smallBoxes"
  | "superPartyKit"
  | "ziplockBag";

export type ProductRecord = {
  categoryId: string;
  images: readonly ProductImage[];
  piecePriceInReais: number;
  id: ProductId;
  pagePath: string;
  routeSlug: string;
};

export type ProductImage = { alt: string; src: string };

const API_REQUEST_DELAY_IN_MILLISECONDS = 450;
const inlineProductRecords: readonly ProductRecord[] = [
  {
    categoryId: "batizado",
    images: [{ alt: "Imagem do produto", src: "/assets/products/05-baptism-kit.svg" }],
    pagePath: "/produtos/kit-lembrancinhas-batizado.html",
    piecePriceInReais: 5.5,
    id: "baptismFavorsKit",
    routeSlug: "kit-lembrancinhas-batizado",
  },
  {
    categoryId: "batizado",
    images: [{ alt: "Imagem do produto", src: "/assets/products/06-baptism-godparents.svg" }],
    pagePath: "/produtos/caixa-padrinhos-batizado.html",
    piecePriceInReais: 69,
    id: "baptismGodparentsBox",
    routeSlug: "caixa-padrinhos-batizado",
  },
  {
    categoryId: "aniversario",
    images: [{ alt: "Imagem do produto", src: "/assets/products/03-boys-adventure.svg" }],
    pagePath: "/produtos/kit-festa-aventura-meninos.html",
    piecePriceInReais: 5.5,
    id: "boysAdventureKit",
    routeSlug: "kit-festa-aventura-meninos",
  },
  {
    categoryId: "aniversario",
    images: [{ alt: "Imagem do produto", src: "/assets/products/04-boys-combo.svg" }],
    pagePath: "/produtos/combo-mesa-meninos.html",
    piecePriceInReais: 5.9,
    id: "boysTableCombo",
    routeSlug: "combo-mesa-meninos",
  },
  {
    categoryId: "lembrancinhas",
    images: [{ alt: "Imagem do produto", src: "/assets/products/14-bucket.svg" }],
    pagePath: "/produtos/kit-diversao-balde.html",
    piecePriceInReais: 31.5,
    id: "bucketKit",
    routeSlug: "kit-diversao-balde",
  },
  {
    categoryId: "lembrancinhas",
    images: [{ alt: "Imagem do produto", src: "/assets/products/18-coloring-kit.svg" }],
    pagePath: "/produtos/kit-de-colorir.html",
    piecePriceInReais: 9.5,
    id: "coloringKit",
    routeSlug: "kit-de-colorir",
  },
  {
    categoryId: "kit-montagem",
    images: [{ alt: "Imagem do produto", src: "/assets/products/08-assembly-kit.svg" }],
    pagePath: "/produtos/kit-montagem-facil.html",
    piecePriceInReais: 5.5,
    id: "easyAssemblyKit",
    routeSlug: "kit-montagem-facil",
  },
  {
    categoryId: "cha-revelacao",
    images: [{ alt: "Imagem do produto", src: "/assets/products/07-gender-reveal.svg" }],
    pagePath: "/produtos/kit-cha-revelacao.html",
    piecePriceInReais: 5.5,
    id: "genderRevealKit",
    routeSlug: "kit-cha-revelacao",
  },
  {
    categoryId: "aniversario",
    images: [{ alt: "Imagem do produto", src: "/assets/products/02-girls-bags.svg" }],
    pagePath: "/produtos/kit-sacolinhas-meninas.html",
    piecePriceInReais: 7.5,
    id: "girlsBagsKit",
    routeSlug: "kit-sacolinhas-meninas",
  },
  {
    categoryId: "aniversario",
    images: [{ alt: "Imagem do produto", src: "/assets/products/01-girls-luxury-kit.svg" }],
    pagePath: "/produtos/kit-festa-luxo-meninas.html",
    piecePriceInReais: 5.5,
    id: "girlsLuxuryKit",
    routeSlug: "kit-festa-luxo-meninas",
  },
  {
    categoryId: "lembrancinhas",
    images: [{ alt: "Imagem do produto", src: "/assets/products/16-filters.svg" }],
    pagePath: "/produtos/filtros-instagram.html",
    piecePriceInReais: 29,
    id: "instagramFilters",
    routeSlug: "filtros-instagram",
  },
  {
    categoryId: "lembrancinhas",
    images: [{ alt: "Imagem do produto", src: "/assets/products/12-magic-slate.svg" }],
    pagePath: "/produtos/lousa-magica.html",
    piecePriceInReais: 15.5,
    id: "magicSlate",
    routeSlug: "lousa-magica",
  },
  {
    categoryId: "lembrancinhas",
    images: [{ alt: "Imagem do produto", src: "/assets/products/10-mini-cinema.svg" }],
    pagePath: "/produtos/kit-cineminha.html",
    piecePriceInReais: 19.9,
    id: "miniCinemaKit",
    routeSlug: "kit-cineminha",
  },
  {
    categoryId: "lembrancinhas",
    images: [{ alt: "Imagem do produto", src: "/assets/products/13-party-tube.svg" }],
    pagePath: "/produtos/tubete.html",
    piecePriceInReais: 4,
    id: "partyTube",
    routeSlug: "tubete",
  },
  {
    categoryId: "lembrancinhas",
    images: [{ alt: "Imagem do produto", src: "/assets/products/17-piggy-bank.svg" }],
    pagePath: "/produtos/cofrinho.html",
    piecePriceInReais: 5.5,
    id: "piggyBank",
    routeSlug: "cofrinho",
  },
  {
    categoryId: "lembrancinhas",
    images: [{ alt: "Imagem do produto", src: "/assets/products/15-small-boxes.svg" }],
    pagePath: "/produtos/caixinhas.html",
    piecePriceInReais: 5.5,
    id: "smallBoxes",
    routeSlug: "caixinhas",
  },
  {
    categoryId: "aniversario",
    images: [{ alt: "Imagem do produto", src: "/assets/products/09-super-kit.svg" }],
    pagePath: "/produtos/super-kit-festa.html",
    piecePriceInReais: 5.9,
    id: "superPartyKit",
    routeSlug: "super-kit-festa",
  },
  {
    categoryId: "lembrancinhas",
    images: [{ alt: "Imagem do produto", src: "/assets/products/11-ziplock.svg" }],
    pagePath: "/produtos/saquinho-ziplock.html",
    piecePriceInReais: 8,
    id: "ziplockBag",
    routeSlug: "saquinho-ziplock",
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
  return `${productCanonicalPagePath(productId)}.html`;
}

export async function getProducts(): Promise<readonly ProductRecord[]> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, API_REQUEST_DELAY_IN_MILLISECONDS);
  });
  return inlineProductRecords;
}

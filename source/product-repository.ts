export type ProductId = "baptismFavorsKit" | "baptismGodparentsBox" | "boysAdventureKit" | "boysTableCombo" | "bucketKit" | "coloringKit" | "easyAssemblyKit" | "genderRevealKit" | "girlsBagsKit" | "girlsLuxuryKit" | "instagramFilters" | "magicSlate" | "miniCinemaKit" | "partyTube" | "piggyBank" | "smallBoxes" | "superPartyKit" | "ziplockBag";

export type ProductRecord = {
  categoryId: string;
  images: readonly ProductImage[];
  imageSrc: string;
  piecePriceInReais: number;
  productId: ProductId;
  pagePath: string;
  routeSlug: string;
};

export type ProductImage = { alt: string; src: string };

const API_REQUEST_DELAY_IN_MILLISECONDS = 450;
const inlineProductRecords: readonly ProductRecord[] = [
  { categoryId: "batizado", imageSrc: "/assets/products/05-baptism-kit.svg", images: [{ alt: "", src: "/assets/products/05-baptism-kit.svg" }], pagePath: "/produtos/kit-lembrancinhas-batizado.html", piecePriceInReais: 5.5, productId: "baptismFavorsKit", routeSlug: "kit-lembrancinhas-batizado" },
  { categoryId: "batizado", imageSrc: "/assets/products/06-baptism-godparents.svg", images: [{ alt: "", src: "/assets/products/06-baptism-godparents.svg" }], pagePath: "/produtos/caixa-padrinhos-batizado.html", piecePriceInReais: 69, productId: "baptismGodparentsBox", routeSlug: "caixa-padrinhos-batizado" },
  { categoryId: "aniversario", imageSrc: "/assets/products/03-boys-adventure.svg", images: [{ alt: "", src: "/assets/products/03-boys-adventure.svg" }], pagePath: "/produtos/kit-festa-aventura-meninos.html", piecePriceInReais: 5.5, productId: "boysAdventureKit", routeSlug: "kit-festa-aventura-meninos" },
  { categoryId: "aniversario", imageSrc: "/assets/products/04-boys-combo.svg", images: [{ alt: "", src: "/assets/products/04-boys-combo.svg" }], pagePath: "/produtos/combo-mesa-meninos.html", piecePriceInReais: 5.9, productId: "boysTableCombo", routeSlug: "combo-mesa-meninos" },
  { categoryId: "keepsakes", imageSrc: "/assets/products/14-bucket.svg", images: [{ alt: "", src: "/assets/products/14-bucket.svg" }], pagePath: "/produtos/kit-diversao-balde.html", piecePriceInReais: 31.5, productId: "bucketKit", routeSlug: "kit-diversao-balde" },
  { categoryId: "keepsakes", imageSrc: "/assets/products/18-coloring-kit.svg", images: [{ alt: "", src: "/assets/products/18-coloring-kit.svg" }], pagePath: "/produtos/kit-de-colorir.html", piecePriceInReais: 9.5, productId: "coloringKit", routeSlug: "kit-de-colorir" },
  { categoryId: "kit-montagem", imageSrc: "/assets/products/08-assembly-kit.svg", images: [{ alt: "", src: "/assets/products/08-assembly-kit.svg" }], pagePath: "/produtos/kit-montagem-facil.html", piecePriceInReais: 5.5, productId: "easyAssemblyKit", routeSlug: "kit-montagem-facil" },
  { categoryId: "cha-revelacao", imageSrc: "/assets/products/07-gender-reveal.svg", images: [{ alt: "", src: "/assets/products/07-gender-reveal.svg" }], pagePath: "/produtos/kit-cha-revelacao.html", piecePriceInReais: 5.5, productId: "genderRevealKit", routeSlug: "kit-cha-revelacao" },
  { categoryId: "aniversario", imageSrc: "/assets/products/02-girls-bags.svg", images: [{ alt: "", src: "/assets/products/02-girls-bags.svg" }], pagePath: "/produtos/kit-sacolinhas-meninas.html", piecePriceInReais: 7.5, productId: "girlsBagsKit", routeSlug: "kit-sacolinhas-meninas" },
  { categoryId: "aniversario", imageSrc: "/assets/products/01-girls-luxury-kit.svg", images: [{ alt: "", src: "/assets/products/01-girls-luxury-kit.svg" }], pagePath: "/produtos/kit-festa-luxo-meninas.html", piecePriceInReais: 5.5, productId: "girlsLuxuryKit", routeSlug: "kit-festa-luxo-meninas" },
  { categoryId: "keepsakes", imageSrc: "/assets/products/16-filters.svg", images: [{ alt: "", src: "/assets/products/16-filters.svg" }], pagePath: "/produtos/filtros-instagram.html", piecePriceInReais: 29, productId: "instagramFilters", routeSlug: "filtros-instagram" },
  { categoryId: "keepsakes", imageSrc: "/assets/products/12-magic-slate.svg", images: [{ alt: "", src: "/assets/products/12-magic-slate.svg" }], pagePath: "/produtos/lousa-magica.html", piecePriceInReais: 15.5, productId: "magicSlate", routeSlug: "lousa-magica" },
  { categoryId: "keepsakes", imageSrc: "/assets/products/10-mini-cinema.svg", images: [{ alt: "", src: "/assets/products/10-mini-cinema.svg" }], pagePath: "/produtos/kit-cineminha.html", piecePriceInReais: 19.9, productId: "miniCinemaKit", routeSlug: "kit-cineminha" },
  { categoryId: "keepsakes", imageSrc: "/assets/products/13-party-tube.svg", images: [{ alt: "", src: "/assets/products/13-party-tube.svg" }], pagePath: "/produtos/tubete.html", piecePriceInReais: 4, productId: "partyTube", routeSlug: "tubete" },
  { categoryId: "keepsakes", imageSrc: "/assets/products/17-piggy-bank.svg", images: [{ alt: "", src: "/assets/products/17-piggy-bank.svg" }], pagePath: "/produtos/cofrinho.html", piecePriceInReais: 5.5, productId: "piggyBank", routeSlug: "cofrinho" },
  { categoryId: "keepsakes", imageSrc: "/assets/products/15-small-boxes.svg", images: [{ alt: "", src: "/assets/products/15-small-boxes.svg" }], pagePath: "/produtos/caixinhas.html", piecePriceInReais: 5.5, productId: "smallBoxes", routeSlug: "caixinhas" },
  { categoryId: "aniversario", imageSrc: "/assets/products/09-super-kit.svg", images: [{ alt: "", src: "/assets/products/09-super-kit.svg" }], pagePath: "/produtos/super-kit-festa.html", piecePriceInReais: 5.9, productId: "superPartyKit", routeSlug: "super-kit-festa" },
  { categoryId: "keepsakes", imageSrc: "/assets/products/11-ziplock.svg", images: [{ alt: "", src: "/assets/products/11-ziplock.svg" }], pagePath: "/produtos/saquinho-ziplock.html", piecePriceInReais: 8, productId: "ziplockBag", routeSlug: "saquinho-ziplock" },
];

export const productRouteSlugById = Object.fromEntries(
  inlineProductRecords.map((product) => [product.productId, product.routeSlug]),
) as Record<ProductId, string>;

export const productImageAssetById = Object.fromEntries(
  inlineProductRecords.map((product) => [product.productId, product.imageSrc]),
) as Record<ProductId, string>;

export const piecePriceByProductId = Object.fromEntries(
  inlineProductRecords.map((product) => [product.productId, product.piecePriceInReais]),
) as Record<ProductId, number>;

export const catalogCategoryByProductId = Object.fromEntries(
  inlineProductRecords.map((product) => [product.productId, product.categoryId]),
) as Record<ProductId, string>;

export function productIdForRouteSlug(routeSlug: string): ProductId | null {
  const product = inlineProductRecords.find((entry) => entry.routeSlug === routeSlug);
  return product?.productId ?? null;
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

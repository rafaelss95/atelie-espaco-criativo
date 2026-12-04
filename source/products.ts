export const productRouteSlugById = {
  baptismFavorsKit: "kit-lembrancinhas-batizado",
  baptismGodparentsBox: "caixa-padrinhos-batizado",
  boysAdventureKit: "kit-festa-aventura-meninos",
  boysTableCombo: "combo-mesa-meninos",
  bucketKit: "kit-diversao-balde",
  coloringKit: "kit-de-colorir",
  easyAssemblyKit: "kit-montagem-facil",
  genderRevealKit: "kit-cha-revelacao",
  girlsBagsKit: "kit-sacolinhas-meninas",
  girlsLuxuryKit: "kit-festa-luxo-meninas",
  instagramFilters: "filtros-instagram",
  magicSlate: "lousa-magica",
  miniCinemaKit: "kit-cineminha",
  partyTube: "tubete",
  piggyBank: "cofrinho",
  smallBoxes: "caixinhas",
  superPartyKit: "super-kit-festa",
  ziplockBag: "saquinho-ziplock",
} as const;

export type ProductId = keyof typeof productRouteSlugById;

export type ProductRouteSlug = (typeof productRouteSlugById)[ProductId];

const productIdByRouteSlug = Object.fromEntries(
  Object.entries(productRouteSlugById).map(([productId, routeSlug]) => [routeSlug, productId]),
) as Record<ProductRouteSlug, ProductId>;

export function productIdForRouteSlug(routeSlug: string): ProductId | null {
  if (Object.hasOwn(productIdByRouteSlug, routeSlug)) {
    return productIdByRouteSlug[routeSlug as ProductRouteSlug];
  }
  return null;
}

export function productPagePath(productId: ProductId): string {
  return `/produtos/${productRouteSlugById[productId]}.html`;
}

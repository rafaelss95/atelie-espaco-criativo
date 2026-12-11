import { resolveProductPrice } from "#source/promotions.ts";

export function resolvedOfferForProductId(
  productId: string,
  basePriceInReais: number,
  categoryId: string,
  at: Date = new Date(),
) {
  return resolveProductPrice(
    {
      basePriceInReais,
      categoryId,
      productId,
    },
    [],
    at,
  );
}

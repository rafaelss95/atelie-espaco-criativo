import { catalogCategoryByProductId } from "#source/catalog-categories.ts";
import { promotionRules, resolveProductPrice } from "#source/promotions.ts";
import type { ProductId } from "#source/products.ts";

export function resolvedOfferForProductId(
  productId: ProductId,
  basePriceInReais: number,
  at: Date = new Date(),
) {
  return resolveProductPrice(
    {
      basePriceInReais,
      categoryId: catalogCategoryByProductId[productId],
      productId,
    },
    promotionRules,
    at,
  );
}
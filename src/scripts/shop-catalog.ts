import type { Catalog } from '#shop/shop-state.ts';
import type { ProductRecord } from '#source/product-repository.ts';
import { resolveProductPrice } from '#source/promotions.ts';

export function rememberProduct(catalog: Catalog, product: ProductRecord): void {
  catalog.categoryByProductId.set(product.id, product.categoryId);
  catalog.pieceMixByProductId.set(product.id, product.pieceMix);
  catalog.piecePriceByProductId.set(product.id, product.piecePriceInReais);
  catalog.productIdByRouteSlug.set(product.routeSlug, product.id);
}

export function writeOfferPrices(
  catalog: Catalog,
  offer: HTMLElement,
  product: ProductRecord,
): number {
  const { dataset } = offer;
  const resolved = resolveProductPrice(
    {
      basePriceInReais: product.piecePriceInReais,
      categoryId: product.categoryId,
      productId: product.id,
    },
    catalog.promotionRules,
    new Date(),
  );
  dataset.productId = product.id;
  dataset.basePiecePrice = String(product.piecePriceInReais);
  dataset.piecePrice = String(resolved.finalPriceInReais);
  return resolved.finalPriceInReais;
}

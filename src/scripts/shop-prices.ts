import type { CartItem, ShopState } from '#shop/shop-state.ts';
import { couponDiscountPercentage, currencyAmount, pieceCount } from '#source/copy.ts';
import { mixDivision } from '#source/kit-piece-mix.ts';
import { packQuantity } from '#source/packs.ts';
import { formatReaisDigits, parseReaisAmount } from '#source/product-pricing.ts';
import { resolveProductPrice } from '#source/promotions.ts';

const PERCENTAGE_BASE = 100;
const PRODUCT_PATH_PATTERN = /\/produtos\/(?<slug>[^./]+)/u;

export function couponDiscountLabel(state: ShopState): string {
  return couponDiscountPercentage(state.coupon?.discountPercentage ?? 0);
}

export function formatReais(value: number): string {
  return currencyAmount(formatReaisDigits(value));
}

export function isCouponActive(state: ShopState): boolean {
  return state.coupon != null && state.coupon.discountPercentage > 0;
}

export function lineReais(state: ShopState, item: CartItem): number {
  const unit = unitPrice(state, item);
  return unit == null ? 0 : unit.final * packQuantity(item.units) * item.quantity;
}

export function mixBreakdownLine(state: ShopState, item: CartItem): string | null {
  const productId = productIdOf(state, item);
  const mix = productId == null ? null : state.catalog.pieceMixByProductId.get(productId);
  if (mix == null) {
    return null;
  }
  const quantity = packQuantity(item.units);
  const division = mixDivision(quantity, mix);
  return division == null ? null : `${pieceCount(quantity)}: ${division}`;
}

export function payReais(state: ShopState, value: number): number {
  const percentage = state.coupon?.discountPercentage ?? 0;
  if (value === 0 || percentage <= 0) {
    return value;
  }
  return Math.round(value * (PERCENTAGE_BASE - percentage)) / PERCENTAGE_BASE;
}

export function productIdOf(state: ShopState, item: CartItem): string | null {
  if (item.productId.length > 0) {
    return item.productId;
  }
  const slug = PRODUCT_PATH_PATTERN.exec(item.page)?.groups?.slug;
  return slug == null ? null : (state.catalog.productIdByRouteSlug.get(slug) ?? null);
}

export function unitPrice(state: ShopState, item: CartItem): UnitPrice | null {
  if (item.price.length === 0) {
    return null;
  }
  const productId = productIdOf(state, item);
  const shownPrice = parseReaisAmount(item.price);
  if (productId == null) {
    return { base: shownPrice, final: shownPrice };
  }
  const resolved = resolveProductPrice(
    {
      basePriceInReais: state.catalog.piecePriceByProductId.get(productId) ?? shownPrice,
      categoryId: state.catalog.categoryByProductId.get(productId) ?? '',
      productId,
    },
    state.catalog.promotionRules,
    new Date(),
  );
  return { base: resolved.basePriceInReais, final: resolved.finalPriceInReais };
}

export type UnitPrice = { base: number; final: number };

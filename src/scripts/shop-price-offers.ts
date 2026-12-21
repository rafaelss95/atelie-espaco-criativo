import type { ShopState } from '#shop/shop-state.ts';
import { findPart, findParts } from '#shop/shop-elements.ts';
import { couponDiscountLabel, formatReais, isCouponActive, payReais } from '#shop/shop-prices.ts';
import { couponDiscountOffer, perPiecePrice, totalForQuantityLabel } from '#source/copy.ts';
import { packQuantity, smallestPackQuantity } from '#source/packs.ts';
import { ProductPriceOfferVariant } from '#source/product-price-offer-variant.ts';
import { parsePiecePriceAttribute } from '#source/product-pricing.ts';

function basePiecePrice(offer: HTMLElement): number | null {
  return parsePiecePriceAttribute(offer.dataset.basePiecePrice ?? null) ?? piecePrice(offer);
}

export function piecePrice(offer: HTMLElement | null): number | null {
  return parsePiecePriceAttribute(offer?.dataset.piecePrice ?? null);
}

export function selectedPieces(form: ParentNode | null): number {
  const checked = form?.querySelector<HTMLInputElement>('[name=person-units]:checked');
  return packQuantity(checked?.value ?? '');
}

export function syncCouponDeals(state: ShopState): void {
  for (const slot of findParts('product-price-slot', HTMLElement)) {
    const offer = findPart('price-offer', HTMLElement, slot);
    const deal = findPart('coupon-deal', HTMLElement, slot);
    const price = piecePrice(offer);
    if (deal == null || price == null) {
      continue;
    }
    const base = price * selectedPieces(slot.closest('form'));
    deal.hidden = !isCouponActive(state) || base === 0;
    if (deal.hidden) {
      continue;
    }
    setPartText(deal, 'coupon-deal-was', formatReais(base));
    setPartText(deal, 'coupon-deal-now', formatReais(payReais(state, base)));
    setPartText(deal, 'coupon-deal-discount', couponDiscountOffer(couponDiscountLabel(state)));
  }
}

export function syncPriceOffers(): void {
  for (const offer of findParts('price-offer', HTMLElement)) {
    const price = piecePrice(offer);
    if (price == null || price === 0) {
      continue;
    }
    const base = basePiecePrice(offer);
    const isPromotion = base != null && base !== price;
    syncPromotionLine(offer, { base, isPromotion, price });
    syncTotalLine(offer, price, offerPieces(offer));
  }
}

function offerPieces(offer: HTMLElement): number {
  switch (offerVariant(offer)) {
    case ProductPriceOfferVariant.CATALOG:
      return smallestPackQuantity();
    case ProductPriceOfferVariant.PRODUCT:
      return selectedPieces(offerForm(offer));
  }
}

function offerForm(offer: HTMLElement): HTMLFormElement | null {
  const card = offer.closest('[data-part="product-card"]');
  return offer.closest('form') ?? card?.querySelector('form') ?? null;
}

function offerVariant(offer: HTMLElement): ProductPriceOfferVariant {
  return (
    Object.values(ProductPriceOfferVariant).find(
      (variant) => variant === offer.dataset.priceVariant,
    ) ?? ProductPriceOfferVariant.PRODUCT
  );
}

function setPartText(root: ParentNode, name: string, text: string): void {
  const element = findPart(name, HTMLElement, root);
  if (element == null) {
    return;
  }
  element.textContent = text;
}

function syncPromotionLine(offer: HTMLElement, prices: OfferPrices): void {
  const promotionLine = findPart('price-promotion-line', HTMLElement, offer);
  const unitLine = findPart('price-unit-line', HTMLElement, offer);
  if (promotionLine != null) {
    promotionLine.hidden = !prices.isPromotion;
    setPartText(promotionLine, 'price-promotion-was', formatReais(prices.base ?? prices.price));
    setPartText(promotionLine, 'price-promotion-now', formatReais(prices.price));
  }
  if (unitLine == null) {
    return;
  }
  unitLine.hidden = prices.isPromotion;
  unitLine.textContent = perPiecePrice(formatReais(prices.price));
}

function syncTotalLine(offer: HTMLElement, price: number, pieceCount: number): void {
  setPartText(offer, 'price-total-label', totalForQuantityLabel(pieceCount));
  setPartText(offer, 'price-total-amount', formatReais(price * pieceCount));
}

type OfferPrices = { base: number | null; isPromotion: boolean; price: number };

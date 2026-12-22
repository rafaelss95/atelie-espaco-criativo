import type { CartItem, Shop, ShopState } from '#shop/shop-state.ts';
import { fieldValue, findPart, findParts } from '#shop/shop-elements.ts';
import { isCouponActive, mixBreakdownLine } from '#shop/shop-prices.ts';
import { readStored, StorageKind, writeStored } from '#shop/shop-storage.ts';
import {
  cartMessageCoupon,
  cartMessageEventDate,
  cartMessageGender,
  cartMessageItem,
  cartMessageProductQuantity,
  cartSummaryAge,
  cartSummaryName,
  cartSummaryPieceCount,
  cartSummaryPostalCode,
  copy,
  productOrderLink,
  productOrderNotes,
  productOrderWhatsApp,
  schoolLabelClass,
  schoolLabelDelivery,
  schoolLabelNeighborhood,
  schoolLabelPrice,
  schoolLabelQuantity,
  schoolLabelSize,
  schoolLabelTheme,
} from '#source/copy.ts';
import { formatEventDate } from '#source/event-date.ts';
import { isCompletePostalCode } from '#source/postal-code.ts';
import { whatsappMeHref } from '#source/store.ts';

const COUPON_STORAGE_KEY = 'atelie-coupon';
const POSTAL_CODE_STORAGE_KEY = 'atelie-cep';

export function cartMessage(state: ShopState): string {
  const lines: string[] = [copy.text.cartCheckoutWhatsAppGreeting];
  for (const [index, item] of state.cart.entries()) {
    lines.push('', cartMessageItem(index + 1, item.name), ...cartItemLines(state, item));
  }
  return [lines, checkoutLines(state)].flat().join('\n');
}

export function productOrderText(state: ShopState, detail: ParentNode): string {
  const product = findPart('product-title', HTMLElement, detail)?.textContent.trim() ?? '';
  const form = findPart('product-form', HTMLFormElement, detail);
  if (product.length === 0 || form == null) {
    return copy.text.quickOrderWhatsAppGreeting;
  }
  const details: [(value: string) => string, string][] = [
    [cartSummaryName, fieldValue(form, '[name=person-name]')],
    [cartSummaryAge, fieldValue(form, '[name=person-age]')],
    [schoolLabelClass, fieldValue(form, '[name=person-class]')],
    [schoolLabelTheme, fieldValue(form, '[name=label-theme]')],
    [schoolLabelNeighborhood, fieldValue(form, '[name=person-neighborhood]')],
    [schoolLabelDelivery, fieldValue(form, '[name=delivery-method]:checked')],
    [schoolLabelSize, fieldValue(form, '[name=label-size]:checked')],
    [schoolLabelQuantity, fieldValue(form, '[name=label-quantity]:checked')],
    [schoolLabelPrice, fieldValue(form, '[name=label-price]')],
    [cartMessageGender, fieldValue(form, '[name=person-gender]:checked')],
    [cartMessageEventDate, fieldValue(form, '[name=event-date]')],
    [cartSummaryPieceCount, fieldValue(form, '[name=person-units]:checked')],
    [productOrderNotes, fieldValue(form, '[name=person-notes]')],
  ];
  const lines = [productOrderWhatsApp(product)];
  for (const [line, value] of details) {
    if (value.length === 0) {
      continue;
    }
    lines.push(line(value));
  }
  return [lines, checkoutLines(state), '', productOrderLink(location.href)].flat().join('\n');
}

export function readSavedCoupon(): string {
  return readStored(StorageKind.SESSION, COUPON_STORAGE_KEY) ?? '';
}

export function readSavedPostalCode(): string {
  return readStored(StorageKind.SESSION, POSTAL_CODE_STORAGE_KEY) ?? '';
}

export function refreshOrderLinks(shop: Shop): void {
  const { state } = shop;
  for (const link of findParts('product-order-link', HTMLAnchorElement)) {
    const detail = link.closest('[data-part="product-detail"]');
    if (detail == null) {
      continue;
    }
    link.href = whatsappMeHref(productOrderText(state, detail));
  }
  const text = orderText(state);
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-order="whatsapp"]')) {
    link.href = whatsappMeHref(text ?? copy.text.quickOrderWhatsAppGreeting);
    link.removeAttribute('aria-disabled');
  }
}

export function writeSavedCoupon(code: string | null): void {
  writeStoredText(COUPON_STORAGE_KEY, code);
}

export function writeSavedPostalCode(postalCode: string | null): void {
  writeStoredText(POSTAL_CODE_STORAGE_KEY, postalCode);
}

function cartItemLines(state: ShopState, item: CartItem): string[] {
  const lines = [
    item.personName.length > 0 ? cartSummaryName(item.personName) : null,
    item.personAge.length > 0 ? cartSummaryAge(item.personAge) : null,
    item.units.length > 0 ? cartSummaryPieceCount(item.units) : null,
    mixBreakdownLine(state, item),
    item.gender.length > 0 ? cartMessageGender(item.gender) : null,
    item.eventDate.length > 0 ? cartMessageEventDate(formatEventDate(item.eventDate)) : null,
    item.notes.length > 0 ? copy.text.cartMessageWithObservations : null,
    cartMessageProductQuantity(String(item.quantity)),
  ];
  return lines.filter((line) => line != null);
}

function checkoutLines(state: ShopState): string[] {
  const lines: string[] = [];
  const couponCode = isCouponActive(state) ? (state.coupon?.code ?? '') : readSavedCoupon();
  if (couponCode.length > 0) {
    lines.push('', cartMessageCoupon(couponCode));
  }
  const postalCode = readSavedPostalCode();
  if (isCompletePostalCode(postalCode)) {
    lines.push(cartSummaryPostalCode(postalCode));
  }
  return lines;
}

function orderText(state: ShopState): string | null {
  if (state.isReady && state.cart.length > 0) {
    return cartMessage(state);
  }
  const detail = findPart('product-detail', HTMLElement);
  return detail == null ? null : productOrderText(state, detail);
}

function writeStoredText(key: string, value: string | null): void {
  writeStored(StorageKind.SESSION, key, value);
}

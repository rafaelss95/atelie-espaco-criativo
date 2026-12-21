import type { CheckoutNote, Shop } from '#shop/shop-state.ts';
import { syncControlReason } from '#shop/shop-disabled-reasons.ts';
import { findParts, toggleState } from '#shop/shop-elements.ts';
import { readSavedPostalCode } from '#shop/shop-order-text.ts';

export function checkoutParts<T extends Element>(
  shop: Shop,
  name: string,
  kind: abstract new () => T,
): Array<T> {
  const { cartPanel } = shop.elements;
  const parts = findParts(name, kind);
  if (cartPanel.hidden) {
    return parts;
  }
  return parts.filter((part) => cartPanel.contains(part));
}

export function showNote(element: HTMLElement, note: CheckoutNote): void {
  element.textContent = note.text;
  toggleState(element, note.state);
}

export function syncCheckoutFields(shop: Shop): void {
  const { state } = shop;
  for (const input of findParts('coupon-input', HTMLInputElement)) {
    input.value = state.coupon?.code ?? '';
  }
  for (const status of findParts('coupon-status', HTMLElement)) {
    showNote(status, state.couponNote);
  }
  for (const input of findParts('postal-code-input', HTMLInputElement)) {
    input.value = readSavedPostalCode();
  }
  for (const result of findParts('freight-result', HTMLElement)) {
    showNote(result, state.freightNote);
  }
  for (const form of findParts('freight-form', HTMLFormElement)) {
    form.removeAttribute('data-calculating');
  }
  for (const input of [
    findParts('coupon-input', HTMLInputElement),
    findParts('postal-code-input', HTMLInputElement),
  ].flat()) {
    input.removeAttribute('data-shake');
    delete input.dataset.touched;
  }
  enableCheckoutButtons(shop);
}

export function enableCheckoutButtons(shop: Shop): void {
  for (const button of [
    checkoutParts(shop, 'coupon-button', HTMLButtonElement),
    checkoutParts(shop, 'freight-button', HTMLButtonElement),
  ].flat()) {
    syncControlReason(button, null);
  }
}

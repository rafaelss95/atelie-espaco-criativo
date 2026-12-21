import type { CheckoutNote, Shop } from '#shop/shop-state.ts';
import type { CouponRecord } from '#source/coupon.ts';
import { renderCart } from '#shop/shop-cart-view.ts';
import { checkoutParts, showNote } from '#shop/shop-checkout.ts';
import { findPart, findParts, restartAnimation } from '#shop/shop-elements.ts';
import { readSavedCoupon, refreshOrderLinks, writeSavedCoupon } from '#shop/shop-order-text.ts';
import { syncCouponDeals } from '#shop/shop-price-offers.ts';
import { couponDiscountLabel } from '#shop/shop-prices.ts';
import { NoteState } from '#shop/shop-state.ts';
import { copy, couponAppliedMessage } from '#source/copy.ts';
import { getCoupon } from '#source/coupon-repository.ts';
import { normalizedCouponCode } from '#source/coupon.ts';

export async function restoreCoupon(shop: Shop): Promise<void> {
  const { state } = shop;
  state.couponLookupNumber += 1;
  const lookupNumber = state.couponLookupNumber;
  const savedCode = readSavedCoupon();
  const coupon = savedCode.length === 0 ? null : await getCoupon(savedCode);
  if (lookupNumber !== state.couponLookupNumber) {
    return;
  }
  if (coupon?.code !== savedCode) {
    writeSavedCoupon(null);
    return;
  }
  acceptCoupon(shop, coupon);
}

export function startCouponFields(shop: Shop): void {
  const { signal } = shop;
  for (const fields of findParts('checkout-fields', HTMLElement)) {
    const input = findPart('coupon-input', HTMLInputElement, fields);
    if (input == null) {
      continue;
    }
    input.value = shop.state.coupon?.code ?? '';
    input.addEventListener(
      'input',
      () => {
        typeCoupon(shop, input);
      },
      { signal },
    );
    input.addEventListener(
      'keydown',
      (event) => {
        if (event.key !== 'Enter') {
          return;
        }
        event.preventDefault();
        void applyCoupon(shop, input);
      },
      { signal },
    );
    findPart('coupon-button', HTMLButtonElement, fields)?.addEventListener(
      'click',
      () => void applyCoupon(shop, input),
      { signal },
    );
  }
}

function acceptCoupon(shop: Shop, coupon: CouponRecord): void {
  const { state } = shop;
  state.coupon = coupon;
  for (const input of checkoutParts(shop, 'coupon-input', HTMLInputElement)) {
    input.value = coupon.code;
    delete input.dataset.shake;
  }
  writeSavedCoupon(coupon.code);
  showCouponNote(shop, {
    state: NoteState.OK,
    text: couponAppliedMessage(couponDiscountLabel(state)),
  });
  syncCouponDeals(state);
  renderCart(shop);
  refreshOrderLinks(shop);
}

async function applyCoupon(shop: Shop, input: HTMLInputElement): Promise<void> {
  const { dataset } = input;
  const { state } = shop;
  const code = normalizedCouponCode(input.value);
  Object.assign(input, { value: code });
  state.couponLookupNumber += 1;
  const lookupNumber = state.couponLookupNumber;
  state.coupon = null;
  writeSavedCoupon(null);
  syncCouponDeals(state);
  renderCart(shop);
  const fields = input.closest('[data-part="checkout-fields"]');
  showCouponNote(shop, { state: NoteState.LOADING, text: copy.text.applyingCouponMessage }, fields);
  const coupon = code.length === 0 ? null : await getCoupon(code);
  if (lookupNumber !== state.couponLookupNumber) {
    return;
  }
  if (coupon != null) {
    acceptCoupon(shop, coupon);
    return;
  }
  dataset.touched = '1';
  restartAnimation(input, 'data-shake');
  showCouponNote(shop, { state: NoteState.PROBLEM, text: copy.text.invalidCouponMessage }, fields);
  syncCouponDeals(state);
}

function showCouponNote(shop: Shop, note: CheckoutNote, onlyFields: Element | null = null): void {
  const { state } = shop;
  state.couponNote = note;
  for (const fields of checkoutParts(shop, 'checkout-fields', HTMLElement)) {
    const status = findPart('coupon-status', HTMLElement, fields);
    if (status == null || (onlyFields != null && fields !== onlyFields)) {
      continue;
    }
    showNote(status, note);
  }
  refreshOrderLinks(shop);
}

function typeCoupon(shop: Shop, input: HTMLInputElement): void {
  const { state } = shop;
  state.couponLookupNumber += 1;
  state.couponNote = { state: null, text: '' };
  const fields = input.closest('[data-part="checkout-fields"]');
  const status = fields == null ? null : findPart('coupon-status', HTMLElement, fields);
  if (status != null) {
    showNote(status, state.couponNote);
  }
  const code = normalizedCouponCode(input.value);
  if (input.value === code) {
    return;
  }
  const caret = input.selectionStart;
  Object.assign(input, { value: code });
  if (caret != null) {
    input.setSelectionRange(caret, caret);
  }
}

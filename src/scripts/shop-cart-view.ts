import type { CartChange, CartItem, Shop, ShopState } from '#shop/shop-state.ts';
import { syncControlReason } from '#shop/shop-disabled-reasons.ts';
import {
  cloneTemplate,
  findPart,
  findParts,
  prefersReducedMotion,
  restartAnimation,
} from '#shop/shop-elements.ts';
import { cartMessage, refreshOrderLinks } from '#shop/shop-order-text.ts';
import { syncCouponDeals } from '#shop/shop-price-offers.ts';
import { formatReais, isCouponActive, lineReais, payReais, unitPrice } from '#shop/shop-prices.ts';
import { CartChangeKind } from '#shop/shop-state.ts';
import { copy, openCartWithCountAriaLabel, perPiecePrice } from '#source/copy.ts';
import { packQuantity } from '#source/packs.ts';
import { whatsappMeHref } from '#source/store.ts';

const NARROW_SCREEN_QUERY = '(max-width: 45rem)';
const OFFERED_SLOT = 'offered';
const PERSON_SEPARATOR = ' · ';

export function assetPath(source: string): string {
  if (source.length === 0 || source.startsWith('data:')) {
    return source;
  }
  try {
    return new URL(source, location.href).pathname;
  } catch {
    return source;
  }
}

export function bump(element: Element | null): void {
  if (element == null || prefersReducedMotion()) {
    return;
  }
  restartAnimation(element, 'data-bump');
}

export function renderCart(shop: Shop, change: CartChange | null = null): void {
  const { elements, state } = shop;
  syncCartCount(shop);
  syncCartOpeners(shop);
  const rows = state.cart.flatMap((item, index) => {
    const row = cartRow(state, item, index);
    if (row == null) {
      return [];
    }
    markChange(row, change, index);
    return [row];
  });
  elements.cartList.replaceChildren(...rows);
  syncCartTotal(state);
  syncCouponDeals(state);
  elements.cartEmpty.hidden = state.cart.length > 0;
  syncControlReason(
    elements.cartClear,
    state.cart.length > 0 ? null : copy.text.nothingToEmptyCartToast,
  );
  syncSendControl(shop);
  if (state.isReady) {
    refreshOrderLinks(shop);
  }
}

export function syncCartOpeners({ elements, state }: Shop): void {
  const { cartEdge, cartToggle } = elements;
  const isOffered = cartToggle.dataset.slot === OFFERED_SLOT || state.cart.length > 0;
  cartToggle.hidden = !isOffered;
  cartEdge.hidden = !isOffered || globalThis.matchMedia(NARROW_SCREEN_QUERY).matches;
}

function cartRow(state: ShopState, item: CartItem, index: number): HTMLLIElement | null {
  const row = cloneTemplate('cart-item-template', HTMLLIElement);
  if (row == null) {
    return null;
  }
  row.dataset.index = String(index);
  syncThumbnail(row, item);
  const title = findPart('cart-item-title', HTMLElement, row);
  if (title != null) {
    title.textContent = item.name;
  }
  syncRowPrices(state, row, item);
  const person = [item.personName, item.personAge, item.gender]
    .filter((part) => part.trim().length > 0)
    .join(PERSON_SEPARATOR);
  const personElement = findPart('cart-person', HTMLElement, row);
  if (personElement != null) {
    personElement.textContent = person;
    personElement.hidden = person.length === 0;
  }
  const notes = findPart('cart-notes', HTMLElement, row);
  if (notes != null) {
    notes.hidden = item.notes.trim().length === 0;
  }
  const quantity = findPart('cart-quantity-value', HTMLElement, row);
  if (quantity != null) {
    quantity.textContent = String(packQuantity(item.units));
  }
  return row;
}

function markChange(row: HTMLLIElement, change: CartChange | null, index: number): void {
  if (change?.index !== index || prefersReducedMotion()) {
    return;
  }
  switch (change.kind) {
    case CartChangeKind.DOWN:
      markQuantity(row, 'data-down');
      break;
    case CartChangeKind.ENTER:
      row.toggleAttribute('data-in', true);
      break;
    case CartChangeKind.UP:
      markQuantity(row, 'data-up');
      break;
  }
}

function markQuantity(row: HTMLLIElement, attribute: string): void {
  row.toggleAttribute('data-tick', true);
  findPart('cart-quantity-value', HTMLElement, row)?.toggleAttribute(attribute, true);
}

function productCardArt(name: string): ProductArt {
  for (const card of findParts('product-card', HTMLElement)) {
    if (findPart('product-link', HTMLElement, card)?.textContent.trim() !== name) {
      continue;
    }
    const image = findPart('product-image', HTMLImageElement, card);
    return { alt: image?.alt ?? '', source: image?.getAttribute('src') ?? '' };
  }
  return { alt: '', source: '' };
}

function syncCartCount({ elements, state }: Shop): void {
  const pieceCount = state.cart.reduce((accumulator, item) => accumulator + item.quantity, 0);
  for (const count of elements.cartCounts) {
    count.textContent = String(pieceCount);
    count.hidden = pieceCount === 0;
  }
  if (state.lastCartPieceCount != null && state.lastCartPieceCount !== pieceCount) {
    bump(elements.cartToggle);
    bump(elements.cartEdge);
  }
  Object.assign(state, { lastCartPieceCount: pieceCount });
  elements.cartToggle.setAttribute(
    'aria-label',
    pieceCount === 0 ? copy.text.openCartAriaLabel : openCartWithCountAriaLabel(pieceCount),
  );
}

function syncCartTotal(state: ShopState): void {
  const total = findPart('cart-total', HTMLElement);
  if (total == null) {
    return;
  }
  const kitsTotal = state.cart.reduce(
    (accumulator, item) => accumulator + lineReais(state, item),
    0,
  );
  total.hidden = kitsTotal === 0;
  const isDiscounted = isCouponActive(state) && kitsTotal > 0;
  const line = findPart('cart-total-line', HTMLElement, total);
  const pay = findPart('cart-total-pay', HTMLElement, total);
  if (line != null) {
    line.hidden = !isDiscounted;
    line.textContent = formatReais(kitsTotal);
  }
  if (pay != null) {
    pay.textContent = formatReais(isDiscounted ? payReais(state, kitsTotal) : kitsTotal);
  }
}

function syncRowPay(state: ShopState, prices: HTMLElement, amount: number): void {
  const line = findPart('cart-line', HTMLElement, prices);
  const pay = findPart('cart-pay', HTMLElement, prices);
  const isDiscounted = isCouponActive(state) && amount > 0;
  if (line != null) {
    line.textContent = formatReais(amount);
    line.toggleAttribute('data-strike', isDiscounted);
  }
  if (pay != null) {
    pay.hidden = !isDiscounted;
    pay.textContent = formatReais(payReais(state, amount));
  }
}

function syncRowPrices(state: ShopState, row: HTMLLIElement, item: CartItem): void {
  const prices = findPart('cart-prices', HTMLElement, row);
  const unit = unitPrice(state, item);
  if (prices == null) {
    return;
  }
  prices.hidden = unit == null || unit.final === 0;
  if (unit == null) {
    return;
  }
  const unitElement = findPart('cart-unit', HTMLElement, prices);
  if (unitElement != null) {
    unitElement.textContent = perPiecePrice(formatReais(unit.final));
  }
  syncRowPay(state, prices, lineReais(state, item));
}

function syncSendControl({ elements, state }: Shop): void {
  const { cartSend } = elements;
  if (state.cart.length === 0) {
    cartSend.removeAttribute('href');
    cartSend.removeAttribute('rel');
    cartSend.removeAttribute('target');
    syncControlReason(cartSend, copy.text.nothingInCartToSendToast);
    return;
  }
  cartSend.href = whatsappMeHref(cartMessage(state));
  cartSend.rel = 'noopener';
  cartSend.target = '_blank';
  syncControlReason(cartSend, null);
}

function syncThumbnail(row: HTMLLIElement, item: CartItem): void {
  const thumbnail = findPart('cart-thumbnail', HTMLImageElement, row);
  if (thumbnail == null) {
    return;
  }
  const art = productCardArt(item.name);
  const source = item.image.length > 0 ? assetPath(item.image) : art.source;
  thumbnail.hidden = source.length === 0;
  thumbnail.src = source;
  thumbnail.alt = [item.imageAlt, art.alt, item.name].find((text) => text.length > 0) ?? '';
}

type ProductArt = { alt: string; source: string };

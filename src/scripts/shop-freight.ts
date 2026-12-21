import type { CheckoutNote, Shop } from '#shop/shop-state.ts';
import type { ShippingProduct } from '#source/shipping-repository.ts';
import { renderCart } from '#shop/shop-cart-view.ts';
import { checkoutParts, showNote } from '#shop/shop-checkout.ts';
import { findPart, findParts, restartAnimation } from '#shop/shop-elements.ts';
import {
  readSavedPostalCode,
  refreshOrderLinks,
  writeSavedPostalCode,
} from '#shop/shop-order-text.ts';
import { selectedPieces } from '#shop/shop-price-offers.ts';
import { formatReais, productIdOf } from '#shop/shop-prices.ts';
import { NoteState } from '#shop/shop-state.ts';
import { readStored, StorageKind, writeStored } from '#shop/shop-storage.ts';
import { copy, incompletePostalCodeMessage, shippingEstimate } from '#source/copy.ts';
import { packQuantity } from '#source/packs.ts';
import {
  POSTAL_CODE_DIGIT_COUNT,
  isCompletePostalCode,
  maskPostalCode,
  postalCodeDigits,
} from '#source/postal-code.ts';
import { getShippingEstimate } from '#source/shipping-repository.ts';

const ESTIMATE_STORAGE_KEY = 'atelie-freight-estimate';
const FREIGHT_LOOKUP_FLOOR_IN_MILLISECONDS = 900;
const HTML_SUFFIX_PATTERN = /\.html$/u;

export function startFreightFields(shop: Shop): void {
  const { signal } = shop;
  for (const form of findParts('freight-form', HTMLFormElement)) {
    const input = findPart('postal-code-input', HTMLInputElement, form);
    if (input == null) {
      continue;
    }
    input.addEventListener(
      'input',
      () => {
        input.value = maskPostalCode(input.value);
      },
      { signal },
    );
    form.addEventListener(
      'submit',
      (event) => {
        event.preventDefault();
        void estimateFreight(shop, input);
      },
      { signal },
    );
  }
  const savedPostalCode = readSavedPostalCode();
  usePostalCode(shop, savedPostalCode, null);
  const savedEstimate = readSavedEstimate(postalCodeDigits(savedPostalCode));
  if (isCompletePostalCode(savedPostalCode) && savedEstimate != null) {
    showFreight(shop, { state: NoteState.OK, text: savedEstimate });
  }
}

async function estimateFreight(shop: Shop, source: HTMLInputElement): Promise<void> {
  const lookupNumber = usePostalCode(shop, source.value, source);
  const digits = postalCodeDigits(source.value);
  if (!isCompletePostalCode(digits)) {
    rejectPostalCode(shop, source, incompletePostalCodeMessage(POSTAL_CODE_DIGIT_COUNT));
    return;
  }
  const forms = checkoutParts(shop, 'freight-form', HTMLFormElement);
  for (const form of forms) {
    form.toggleAttribute('data-calculating', true);
  }
  showFreight(shop, { state: NoteState.LOADING, text: copy.text.calculatingShippingMessage });
  const [estimate] = await Promise.all([
    getShippingEstimate({ destinationPostalCode: digits, products: shippingProducts(shop) }),
    new Promise((resolve) => {
      globalThis.setTimeout(resolve, FREIGHT_LOOKUP_FLOOR_IN_MILLISECONDS);
    }),
  ]);
  if (lookupNumber !== shop.state.freightLookupNumber) {
    return;
  }
  for (const form of forms) {
    delete form.dataset.calculating;
  }
  if (estimate == null) {
    writeStored(StorageKind.SESSION, ESTIMATE_STORAGE_KEY, null);
    rejectPostalCode(shop, source, copy.text.unrecognizedPostalCodeMessage);
    return;
  }
  const text = shippingEstimate(
    estimate.region,
    formatReais(estimate.lowInReais),
    formatReais(estimate.highInReais),
  );
  writeStored(
    StorageKind.SESSION,
    ESTIMATE_STORAGE_KEY,
    JSON.stringify({ postalCode: digits, text }),
  );
  showFreight(shop, { state: NoteState.OK, text });
}

function readSavedEstimate(postalCode: string): string | null {
  try {
    const saved: unknown = JSON.parse(
      readStored(StorageKind.SESSION, ESTIMATE_STORAGE_KEY) ?? 'null',
    );
    if (typeof saved !== 'object' || saved == null) {
      return null;
    }
    const estimate = new Map<string, unknown>(Object.entries(saved));
    const text = estimate.get('text');
    return estimate.get('postalCode') === postalCode && typeof text === 'string' ? text : null;
  } catch {
    return null;
  }
}

function rejectPostalCode(shop: Shop, source: HTMLInputElement, message: string): void {
  const { dataset } = source;
  dataset.touched = '1';
  showFreight(shop, { state: NoteState.PROBLEM, text: message });
  for (const input of checkoutParts(shop, 'postal-code-input', HTMLInputElement)) {
    if (input !== source) {
      continue;
    }
    restartAnimation(input, 'data-shake');
  }
}

function shippingProducts(shop: Shop): ReadonlyArray<ShippingProduct> {
  const { state } = shop;
  const cartProducts = state.cart.flatMap((item) => {
    const productId = productIdOf(state, item);
    return productId == null
      ? []
      : [{ productId, quantity: packQuantity(item.units) * item.quantity }];
  });
  if (cartProducts.length > 0) {
    return cartProducts;
  }
  const routeSlug = (location.pathname.split('/').at(-1) ?? '').replace(HTML_SUFFIX_PATTERN, '');
  const productId = state.catalog.productIdByRouteSlug.get(routeSlug);
  const form = findPart('product-form', HTMLFormElement);
  return productId == null || form == null ? [] : [{ productId, quantity: selectedPieces(form) }];
}

function showFreight(shop: Shop, note: CheckoutNote): void {
  const { state } = shop;
  const results = checkoutParts(shop, 'freight-result', HTMLElement);
  const isShown = results.every(
    (result) => result.textContent === note.text && (result.dataset.state ?? null) === note.state,
  );
  if (isShown) {
    return;
  }
  state.freightNote = note;
  for (const result of results) {
    showNote(result, note);
  }
  refreshOrderLinks(shop);
  renderCart(shop);
}

function usePostalCode(shop: Shop, text: string, source: HTMLInputElement | null): number {
  const { state } = shop;
  const postalCode = maskPostalCode(text);
  if (postalCode !== readSavedPostalCode()) {
    writeStored(StorageKind.SESSION, ESTIMATE_STORAGE_KEY, null);
    showFreight(shop, { state: null, text: '' });
  }
  for (const input of checkoutParts(shop, 'postal-code-input', HTMLInputElement)) {
    input.value = postalCode;
  }
  if (source != null) {
    Object.assign(source, { value: postalCode });
  }
  writeSavedPostalCode(postalCode);
  refreshOrderLinks(shop);
  state.freightLookupNumber += 1;
  return state.freightLookupNumber;
}

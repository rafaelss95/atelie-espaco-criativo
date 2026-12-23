import type { Store } from '#store/store-state.ts';
import { findPart } from '#store/store-elements.ts';

export function startChosenPrice({ signal }: Store): void {
  const form = findPart('label-form', HTMLFormElement);
  form?.addEventListener(
    'change',
    ({ target }) => {
      if (!(target instanceof HTMLInputElement) || target.dataset.price == null) {
        return;
      }
      const { originalPrice = '', price } = target.dataset;
      showPrice('chosen-original-price', originalPrice);
      showPrice('chosen-price', price);
    },
    { signal },
  );
}

function showPrice(part: string, text: string): void {
  const element = findPart(part, HTMLElement);
  if (element != null) {
    element.textContent = text;
  }
}

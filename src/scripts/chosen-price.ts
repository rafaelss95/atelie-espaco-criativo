import type { Page } from '#scripts/state';
import { findPart, findParts } from '#scripts/elements';
import { priceText } from '#source/school-label-price';

export function startChosenPrice({ signal }: Page): void {
  const form = findPart('label-form', HTMLFormElement);
  if (form == null) {
    return;
  }
  const update = (): void => {
    showPrices(form);
  };
  form.addEventListener('change', update, { signal });
  update();
}

function showPrice(part: string, amount: string | undefined, extraAmount = 0): void {
  if (amount == null) {
    return;
  }
  for (const element of findParts(part, HTMLElement)) {
    element.textContent = priceText(Number(amount) + extraAmount);
  }
}

function showPrices(form: HTMLFormElement): void {
  const choice = form.querySelector<HTMLInputElement>('[data-price]:checked');
  const extra = form.querySelector<HTMLInputElement>('[data-extra-price]:checked');
  const extraAmount = Number(extra?.dataset.extraPrice ?? 0);
  const { originalPrice, price } = (choice ?? form).dataset;
  showPrice('chosen-original-price', originalPrice);
  showPrice('chosen-price', price);
  showPrice('chosen-total', price, extraAmount);
}

import type { Page } from '#scripts/state';
import { findPart, findParts } from '#scripts/elements';
import { priceText } from '#source/school-label-price';

export function startChosenTotal({ signal }: Page): void {
  const form = findPart('label-form', HTMLFormElement);
  if (form == null) {
    return;
  }
  const update = (): void => {
    showTotals(form);
  };
  form.addEventListener('change', update, { signal });
  update();
}

function showTotal(part: string, priceInReais: string | undefined, extraInReais: number): void {
  if (priceInReais == null) {
    return;
  }
  const total = priceText(Number(priceInReais) + extraInReais);
  for (const element of findParts(part, HTMLElement)) {
    element.textContent = total;
  }
}

function showTotals(form: HTMLFormElement): void {
  const choice = form.querySelector<HTMLInputElement>('[data-price]:checked');
  const extra = form.querySelector<HTMLInputElement>('[data-extra-price]:checked');
  const extraInReais = Number(extra?.dataset.extraPrice ?? 0);
  const { originalPrice, price } = (choice ?? form).dataset;
  showTotal('chosen-total', price, extraInReais);
  showTotal('former-total', originalPrice, extraInReais);
}

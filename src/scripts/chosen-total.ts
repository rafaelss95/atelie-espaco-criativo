import type { Page } from '#scripts/state';
import { findPart, findParts } from '#scripts/elements';
import { priceText } from '#source/school-label-price';

export function startChosenTotal({ signal }: Page): void {
  const form = findPart('label-form', HTMLFormElement);
  if (form == null) {
    return;
  }
  const update = (): void => {
    showTotal(form);
  };
  form.addEventListener('change', update, { signal });
  update();
}

function showTotal(form: HTMLFormElement): void {
  const choice = form.querySelector<HTMLInputElement>('[data-price]:checked');
  const extra = form.querySelector<HTMLInputElement>('[data-extra-price]:checked');
  const { price } = (choice ?? form).dataset;
  if (price == null) {
    return;
  }
  const total = priceText(Number(price) + Number(extra?.dataset.extraPrice ?? 0));
  for (const element of findParts('chosen-total', HTMLElement)) {
    element.textContent = total;
  }
}

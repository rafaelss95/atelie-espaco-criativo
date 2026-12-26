import { numberFrom } from '@rafaelss95/toolkit/parsed-number';
import type { Page } from '#scripts/state';
import { findPart, findParts } from '#scripts/elements';
import { priceText } from '#source/school-label-price';

export function chosenTotalInReais(form: HTMLFormElement): number {
  const { price, studentPriceInReais } = chosenPrices(form);
  return numberFrom(price) + studentPriceInReais;
}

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

function chosenPrices(form: HTMLFormElement): ChosenPrices {
  const choice = form.querySelector<HTMLInputElement>('[data-price]:checked');
  const student = form.querySelector<HTMLInputElement>('[data-student-price]:checked');
  const { originalPrice, price } = (choice ?? form).dataset;
  return {
    originalPrice,
    price,
    studentPriceInReais: student == null ? 0 : numberFrom(student.dataset.studentPrice),
  };
}

function showTotal(
  part: string,
  priceInReais: string | undefined,
  studentPriceInReais: number,
): void {
  if (priceInReais == null) {
    return;
  }
  const total = priceText(numberFrom(priceInReais) + studentPriceInReais);
  for (const element of findParts(part, HTMLElement)) {
    element.textContent = total;
  }
}

function showTotals(form: HTMLFormElement): void {
  const { originalPrice, price, studentPriceInReais } = chosenPrices(form);
  showTotal('chosen-total', price, studentPriceInReais);
  showTotal('former-total', originalPrice, studentPriceInReais);
}

type ChosenPrices = {
  originalPrice: string | undefined;
  price: string | undefined;
  studentPriceInReais: number;
};

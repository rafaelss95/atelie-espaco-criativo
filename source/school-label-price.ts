import type { SchoolLabel, SchoolLabelChoice } from '#source/school-labels.ts';
import { currencyAmount, startingPrice } from '#source/copy.ts';
import { formatReaisDigits } from '#source/product-pricing.ts';

export function choiceText({ label, priceInReais }: SchoolLabelChoice): string {
  return priceInReais == null ? label : `${label} ${priceText(priceInReais)}`;
}

export function schoolLabelPrice({ options, priceInReais }: SchoolLabel): string {
  const price = priceText(priceInReais);
  return options.length > 0 ? startingPrice(price) : price;
}

function priceText(value: number): string {
  return currencyAmount(formatReaisDigits(value));
}

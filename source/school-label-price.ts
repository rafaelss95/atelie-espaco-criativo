import type { SchoolLabel, SchoolLabelChoice } from '#source/school-labels.ts';
import { currencyAmount, startingPrice } from '#source/copy.ts';
import { formatReaisDigits } from '#source/product-pricing.ts';

export function choiceText({ label, priceInReais }: SchoolLabelChoice): string {
  return priceInReais == null ? label : `${label} ${priceText(priceInReais)}`;
}

export function hasPricedChoice(options: SchoolLabel['options']): boolean {
  return options.some(({ choices }) => choices.some((choice) => choice.priceInReais != null));
}

export function schoolLabelPrice({ options, priceInReais }: SchoolLabel): string {
  const price = priceText(priceInReais);
  return hasPricedChoice(options) ? startingPrice(price) : price;
}

function priceText(value: number): string {
  return currencyAmount(formatReaisDigits(value));
}

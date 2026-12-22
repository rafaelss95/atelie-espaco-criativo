import type { SchoolLabel, SchoolLabelChoice } from '#source/school-labels.ts';
import { currencyAmount, reducedPrice, startingPrice } from '#source/copy.ts';
import { formatReaisDigits } from '#source/product-pricing.ts';

export function choiceText({
  label,
  originalPriceInReais,
  priceInReais,
}: SchoolLabelChoice): string {
  if (priceInReais == null) {
    return label;
  }
  const price = priceText(priceInReais);
  return originalPriceInReais == null
    ? `${label} ${price}`
    : `${label}, ${reducedPrice(priceText(originalPriceInReais), price)}`;
}

export function hasPricedChoice(options: SchoolLabel['options']): boolean {
  return options.some(({ choices }) => choices.some((choice) => choice.priceInReais != null));
}

export function schoolLabelOriginalPrice({ originalPriceInReais }: SchoolLabel): string | null {
  return originalPriceInReais == null ? null : priceText(originalPriceInReais);
}

export function schoolLabelPrice({ options, priceInReais }: SchoolLabel): string {
  const price = priceText(priceInReais);
  return hasPricedChoice(options) ? startingPrice(price) : price;
}

function priceText(value: number): string {
  return currencyAmount(formatReaisDigits(value));
}

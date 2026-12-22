import type { SchoolLabel, SchoolLabelChoice } from '#source/school-labels.ts';
import { currencyAmount, schoolLabelSizedUnits, startingPrice } from '#source/copy.ts';
import { formatReaisDigits } from '#source/product-pricing.ts';

export function choicePrices({
  originalPriceInReais,
  priceInReais,
}: SchoolLabelChoice): ChoicePrices | null {
  if (priceInReais == null) {
    return null;
  }
  return {
    originalPrice: originalPriceInReais == null ? null : priceText(originalPriceInReais),
    price: priceText(priceInReais),
  };
}

export function choiceText(choice: SchoolLabelChoice): string {
  const { label, mark } = choice;
  const text = mark == null ? label : schoolLabelSizedUnits(label, mark);
  const prices = choicePrices(choice);
  return prices == null ? text : `${text} ${prices.price}`;
}

export function firstPrice({ priceInReais }: SchoolLabel): string {
  return priceText(priceInReais);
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

export type ChoicePrices = { originalPrice: string | null; price: string };

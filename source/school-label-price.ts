import type { SchoolLabel, SchoolLabelChoice } from '#source/school-labels';
import { currencyAmount, schoolLabelSizedUnits, startingPrice } from '#source/copy';
import { formatReaisDigits } from '#source/format-price';

export function choicePrice({ priceInReais }: SchoolLabelChoice): string | null {
  return priceInReais == null ? null : priceText(priceInReais);
}

export function choiceText(choice: SchoolLabelChoice): string {
  const { label, mark } = choice;
  const text = mark == null ? label : schoolLabelSizedUnits(label, mark);
  const price = choicePrice(choice);
  return price == null ? text : `${text} ${price}`;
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

export function priceText(value: number): string {
  return currencyAmount(formatReaisDigits(value));
}

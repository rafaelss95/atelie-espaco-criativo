import type { SchoolLabel } from '#source/school-labels.ts';
import { schoolLabelPrice } from '#source/school-label-price.ts';

const LEAD_PART_COUNT = 2;
const JOINING_SPACE = '\u00A0';

export function cardDescription({ description }: SchoolLabel): string {
  const lead = description.split(', ').slice(0, LEAD_PART_COUNT).join(', ');
  return lead.replace(/\.?$/u, '.');
}

export function cardPrice(label: SchoolLabel): string {
  return schoolLabelPrice(label).replaceAll(/ (?!R\$)/gu, JOINING_SPACE);
}

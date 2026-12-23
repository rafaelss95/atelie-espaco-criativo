import type { SchoolLabel } from '#source/school-labels.ts';

const FINAL_PERIOD_PATTERN = /\.?$/u;
const LEAD_PART_COUNT = 2;

export function cardDescription({ description }: SchoolLabel): string {
  const lead = description.split(', ').slice(0, LEAD_PART_COUNT).join(', ');
  return lead.replace(FINAL_PERIOD_PATTERN, '.');
}

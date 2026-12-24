import type { SchoolLabel } from '#source/school-labels';
import { copy } from '#source/copy';

const FINAL_PERIOD_PATTERN = /\.?$/u;
const LEAD_PART_COUNT = 2;
const VINYL_PATTERN = /\bvinil\b/iu;

export function cardDescription({ description }: SchoolLabel): string {
  const lead = description.split(', ').slice(0, LEAD_PART_COUNT).join(', ');
  return lead.replace(FINAL_PERIOD_PATTERN, '.');
}

export function cardMaterial({ material }: SchoolLabel): string | null {
  if (material == null) {
    return null;
  }
  return VINYL_PATTERN.test(material) ? copy.text.labelCardVinyl : copy.text.labelCardPaper;
}

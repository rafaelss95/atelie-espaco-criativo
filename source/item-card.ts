import type { SchoolLabel } from '#source/school-labels';
import { copy, schoolLabelStickerCount, schoolLabelStickerRange } from '#source/copy';
import { SchoolLabelCategory } from '#source/school-label-category';
import { comesInOneSize, sizeCounts, stickerCount } from '#source/school-label-count';
import { SchoolLabelMaterialKind } from '#source/school-label-material-kind';

const FINAL_PERIOD_PATTERN = /\.?$/u;
const LEAD_PART_COUNT = 2;

export function cardDescription({ description }: SchoolLabel): string {
  const lead = description.split(', ').slice(0, LEAD_PART_COUNT).join(', ');
  return lead.replace(FINAL_PERIOD_PATTERN, '.');
}

export function cardMaterial({ category, materialKind }: SchoolLabel): string | null {
  switch (category) {
    case SchoolLabelCategory.KEYCHAIN:
      return null;
    case SchoolLabelCategory.KIT:
      return materialText(materialKind);
    case SchoolLabelCategory.SHEET:
    case SchoolLabelCategory.STICKER:
      return null;
  }
}

export function cardQuantity(label: SchoolLabel): string | null {
  if (comesInOneSize(label)) {
    const counts = sizeCounts(label);
    return schoolLabelStickerRange(Math.min(...counts), Math.max(...counts));
  }
  const total = stickerCount(label);
  return total > 0 ? schoolLabelStickerCount(total) : null;
}

function materialText(materialKind: SchoolLabelMaterialKind | null): string | null {
  switch (materialKind) {
    case SchoolLabelMaterialKind.ACRYLIC:
      return null;
    case SchoolLabelMaterialKind.PAPER:
      return copy.text.labelCardPaper;
    case SchoolLabelMaterialKind.VINYL:
      return copy.text.labelCardVinyl;
    case null:
      return null;
  }
}

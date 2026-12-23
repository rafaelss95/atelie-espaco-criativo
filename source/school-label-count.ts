import type { SchoolLabel, SchoolLabelItem } from '#source/school-labels.ts';
import { SchoolLabelCategory } from '#source/school-label-category.ts';
import { SchoolLabelOptionKind } from '#source/school-label-option-kind.ts';

const categoriesWithTotal = new Set([SchoolLabelCategory.KIT, SchoolLabelCategory.SHEET]);
const stickerMarks = new Set(['P', 'M', 'G']);

export function comesInOneSize({ options }: SchoolLabel): boolean {
  return options.some(({ kind }) => kind === SchoolLabelOptionKind.SIZE);
}

export function isStickerSize({ mark = '' }: SchoolLabelItem): boolean {
  return stickerMarks.has(mark);
}

export function stickerCount(label: SchoolLabel): number {
  const { category, items } = label;
  if (comesInOneSize(label) || !categoriesWithTotal.has(category)) {
    return 0;
  }
  let total = 0;
  for (const item of items) {
    total += isStickerSize(item) ? (item.count ?? 0) : 0;
  }
  return total;
}

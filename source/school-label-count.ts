import type { SchoolLabel, SchoolLabelItem } from '#source/school-labels.ts';
import { SchoolLabelCategory } from '#source/school-label-category.ts';
import { SchoolLabelOptionKind } from '#source/school-label-option-kind.ts';

const categoriesWithTotal = new Set([SchoolLabelCategory.KIT, SchoolLabelCategory.SHEET]);
const stickerMarks = new Set(['G', 'M', 'P']);

export function isStickerSize({ mark = '' }: SchoolLabelItem): boolean {
  return stickerMarks.has(mark);
}

export function stickerCount({ category, items, options }: SchoolLabel): number {
  const comesInOneSize = options.some(({ kind }) => kind === SchoolLabelOptionKind.SIZE);
  if (comesInOneSize || !categoriesWithTotal.has(category)) {
    return 0;
  }
  let total = 0;
  for (const item of items) {
    total += isStickerSize(item) ? (item.count ?? 0) : 0;
  }
  return total;
}

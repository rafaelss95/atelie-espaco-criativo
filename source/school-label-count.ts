import type { SchoolLabel, SchoolLabelItem } from '#source/school-labels.ts';
import { SchoolLabelCategory } from '#source/school-label-category.ts';

const categoriesWithTotal = new Set([SchoolLabelCategory.KIT]);
const stickerMarks = new Set(['G', 'M', 'P']);

export function isStickerSize({ mark = '' }: SchoolLabelItem): boolean {
  return stickerMarks.has(mark);
}

export function itemTitle({ count, title }: SchoolLabelItem): string {
  return count == null ? title : `${count} ${title}`;
}

export function stickerCount({ category, items }: SchoolLabel): number {
  if (!categoriesWithTotal.has(category)) {
    return 0;
  }
  let total = 0;
  for (const item of items) {
    total += isStickerSize(item) ? (item.count ?? 0) : 0;
  }
  return total;
}

export function stickerSizeCount({ items }: SchoolLabel): number {
  return items.filter((item) => isStickerSize(item)).length;
}

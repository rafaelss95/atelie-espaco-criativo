import type { SchoolLabel, SchoolLabelItem } from '#source/school-labels';
import { labelSizes } from '#source/label-sizes';
import { SchoolLabelCategory } from '#source/school-label-category';
import { SchoolLabelOptionKind } from '#source/school-label-option-kind';

const categoriesWithTotal = new Set([SchoolLabelCategory.KIT, SchoolLabelCategory.SHEET]);

export function comesInOneSize({ options }: SchoolLabel): boolean {
  return options.some(({ kind }) => kind === SchoolLabelOptionKind.SIZE);
}

export function isStickerSize({ mark }: SchoolLabelItem): boolean {
  return labelSizes.some((labelSize) => labelSize.mark === mark);
}

export function sizeCounts({ items }: SchoolLabel): ReadonlyArray<number> {
  return items.flatMap((item) => (isStickerSize(item) ? (item.count ?? []) : []));
}

export function stickerCount(label: SchoolLabel): number {
  if (comesInOneSize(label) || !categoriesWithTotal.has(label.category)) {
    return 0;
  }
  let total = 0;
  for (const count of sizeCounts(label)) {
    total += count;
  }
  return total;
}

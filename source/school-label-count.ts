import type { SchoolLabel, SchoolLabelItem } from '#source/school-labels.ts';

const stickerMarks = new Set(['G', 'M', 'P']);

export function itemTitle({ count, title }: SchoolLabelItem): string {
  return count == null ? title : `${count} ${title}`;
}

export function stickerCount({ items, options }: SchoolLabel): number {
  if (options.length > 0) {
    return 0;
  }
  let total = 0;
  for (const { count = 0, mark = '' } of items) {
    total += stickerMarks.has(mark) ? count : 0;
  }
  return total;
}

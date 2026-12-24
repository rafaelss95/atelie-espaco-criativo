import type { SchoolLabel } from '#source/school-labels';
import { SchoolLabelCategory } from '#source/school-label-category';

const cutoutCategories = new Set([SchoolLabelCategory.KEYCHAIN, SchoolLabelCategory.STICKER]);

export function hasCutoutPicture({ category }: SchoolLabel): boolean {
  return cutoutCategories.has(category);
}

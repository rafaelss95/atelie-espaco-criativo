import type { SchoolLabel } from '#source/school-labels';
import { SchoolLabelCategory } from '#source/school-label-category';

export enum StudentCheckboxPlace {
  BELOW_OPTIONS = 'below-options',
  BESIDE_TOTAL = 'beside-total',
  WHOLE_COLUMN = 'whole-column',
}

export function studentCheckboxPlace({ category, options }: SchoolLabel): StudentCheckboxPlace {
  if (category === SchoolLabelCategory.KIT || category === SchoolLabelCategory.SHEET) {
    return StudentCheckboxPlace.BESIDE_TOTAL;
  }
  return options.length > 0
    ? StudentCheckboxPlace.BELOW_OPTIONS
    : StudentCheckboxPlace.WHOLE_COLUMN;
}

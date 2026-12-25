import type { SchoolLabel } from '#source/school-labels';
import { SchoolLabelCategory } from '#source/school-label-category';

export enum LabelExtraPlace {
  BELOW_CHOICES = 'below-choices',
  BESIDE_TOTAL = 'beside-total',
  WHOLE_COLUMN = 'whole-column',
}

export function labelExtraPlace({ category, options }: SchoolLabel): LabelExtraPlace {
  if (category === SchoolLabelCategory.KIT || category === SchoolLabelCategory.SHEET) {
    return LabelExtraPlace.BESIDE_TOTAL;
  }
  return options.length > 0 ? LabelExtraPlace.BELOW_CHOICES : LabelExtraPlace.WHOLE_COLUMN;
}

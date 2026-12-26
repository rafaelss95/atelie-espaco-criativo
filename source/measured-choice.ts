import type { SchoolLabelChoice } from '#source/school-labels';
import { SchoolLabelMaterialKind } from '#source/school-label-material-kind';
import { SchoolLabelOptionKind } from '#source/school-label-option-kind';

export function measuredChoice(
  kind: SchoolLabelOptionKind,
  { count = 1, isWashable = false, mark = '' }: SchoolLabelChoice,
): string {
  switch (kind) {
    case SchoolLabelOptionKind.MATERIAL:
      return isWashable ? SchoolLabelMaterialKind.VINYL : SchoolLabelMaterialKind.PAPER;
    case SchoolLabelOptionKind.QUANTITY:
      return String(count);
    case SchoolLabelOptionKind.SIZE:
      return mark;
  }
}

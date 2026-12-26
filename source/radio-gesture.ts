import type { SchoolLabelChoice } from '#source/school-labels';
import { SchoolLabelOptionKind } from '#source/school-label-option-kind';

export enum RadioGesture {
  GLOSS = 'gloss',
  JUMP = 'jump',
  POP = 'pop',
  POUR = 'pour',
  SKIP = 'skip',
  SLAM = 'slam',
  STICK = 'stick',
}

const gestureByMark = new Map([
  ['G', RadioGesture.SLAM],
  ['M', RadioGesture.JUMP],
  ['P', RadioGesture.SKIP],
]);

export function radioGesture(
  kind: SchoolLabelOptionKind,
  { isWashable = false, mark = '' }: SchoolLabelChoice,
): RadioGesture {
  switch (kind) {
    case SchoolLabelOptionKind.MATERIAL:
      return isWashable ? RadioGesture.POUR : RadioGesture.GLOSS;
    case SchoolLabelOptionKind.QUANTITY:
      return RadioGesture.STICK;
    case SchoolLabelOptionKind.SIZE:
      return gestureByMark.get(mark) ?? RadioGesture.POP;
  }
}

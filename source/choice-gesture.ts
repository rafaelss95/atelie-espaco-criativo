import type { SchoolLabelChoice } from '#source/school-labels';
import { SchoolLabelOptionKind } from '#source/school-label-option-kind';

export enum ChoiceGesture {
  GLOSS = 'gloss',
  JUMP = 'jump',
  POP = 'pop',
  POUR = 'pour',
  SKIP = 'skip',
  SLAM = 'slam',
}

const gestureByMark = new Map([
  ['G', ChoiceGesture.SLAM],
  ['M', ChoiceGesture.JUMP],
  ['P', ChoiceGesture.SKIP],
]);

export function choiceGesture(
  kind: SchoolLabelOptionKind,
  { isWashable = false, mark = '' }: SchoolLabelChoice,
): ChoiceGesture {
  switch (kind) {
    case SchoolLabelOptionKind.MATERIAL:
      return isWashable ? ChoiceGesture.POUR : ChoiceGesture.GLOSS;
    case SchoolLabelOptionKind.QUANTITY:
      return ChoiceGesture.POP;
    case SchoolLabelOptionKind.SIZE:
      return gestureByMark.get(mark) ?? ChoiceGesture.POP;
  }
}

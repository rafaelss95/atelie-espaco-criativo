export enum SchoolLabelTone {
  GREEN = 'green',
  PINK = 'pink',
  TEAL = 'teal',
  YELLOW = 'yellow',
}

export const toneSequence = [
  SchoolLabelTone.PINK,
  SchoolLabelTone.TEAL,
  SchoolLabelTone.YELLOW,
  SchoolLabelTone.GREEN,
] as const;

export function toneAt(position: number): SchoolLabelTone {
  return toneSequence[position % toneSequence.length] ?? SchoolLabelTone.PINK;
}

enum PreviewAccent {
  BAPTISM = 'var(--color-accent-baptism)',
  BOYS = 'var(--color-accent-boys)',
  DEFAULT = 'var(--color-accent)',
  GIRLS = 'var(--color-accent-girls)',
}

const BAPTISM_CATEGORY = 'batizado';

export function previewAccent(choice: PreviewChoice): string {
  if (choice.categoryId === BAPTISM_CATEGORY) {
    return PreviewAccent.BAPTISM;
  }
  if (choice.isBoyChosen) {
    return PreviewAccent.BOYS;
  }
  if (choice.isGenderChosen) {
    return PreviewAccent.GIRLS;
  }
  return accentByTone.get(choice.tone ?? '') ?? PreviewAccent.DEFAULT;
}

const accentByTone = new Map([
  ['boys', PreviewAccent.BOYS],
  ['girls', PreviewAccent.GIRLS],
]);

export type PreviewChoice = {
  categoryId: string | null;
  isBoyChosen: boolean;
  isGenderChosen: boolean;
  tone: string | null;
};

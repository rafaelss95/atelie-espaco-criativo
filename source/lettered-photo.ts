import { LabelFont } from '#source/label-font';

const photos = import.meta.glob<LetteredPhoto>('./lettered-photos/*.json', {
  eager: true,
  import: 'default',
});

export function letteredPhoto(pictureName: string): LetteredPhoto | null {
  return photos[`./lettered-photos/${pictureName}.json`] ?? null;
}

export function letteringFonts({ designs }: LetteredPhoto): ReadonlyArray<LabelFont> {
  const lines = designs.flatMap(({ layouts, schoolClass }) => [layouts.flat(), schoolClass].flat());
  const names = new Set(lines.map(({ font }) => font));
  return Object.values(LabelFont).filter((font) => names.has(font));
}

type LabelDesign = {
  arc?: string;
  layouts: ReadonlyArray<ReadonlyArray<LetteringLine>>;
  name: string;
  schoolClass: ReadonlyArray<LetteringLine>;
};

type LabelPlace = { design: string; matrix: string };

type LabelRing = { left: number; radius: number; top: number; width: number };

type LabelSheet = {
  covers?: string;
  paper?: string;
  places: ReadonlyArray<LabelPlace>;
  rings?: ReadonlyArray<LabelRing>;
};

export type LetteredPhoto = {
  designs: ReadonlyArray<LabelDesign>;
  portrait?: PhotoCorner;
  sheets: ReadonlyArray<LabelSheet>;
};

export type LetteringLine = {
  anchor: string;
  fill: string;
  font: string;
  isUppercase?: boolean;
  left: number;
  middle: number;
  rise: number;
  room: number;
  size: number;
  stroke?: string;
  strokeWidth?: number;
  transform?: string;
};

type PhotoCorner = { left: number; top: number };

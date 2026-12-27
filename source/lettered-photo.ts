import type { LabelText } from '#source/label-name-lines';

const photos = import.meta.glob<LetteredPhoto>('./lettered-photos/*.json', {
  eager: true,
  import: 'default',
});

export function letteredPhoto(pictureName: string): LetteredPhoto | null {
  return photos[`./lettered-photos/${pictureName}.json`] ?? null;
}

type LabelDesign = {
  arc?: string;
  layouts: ReadonlyArray<ReadonlyArray<LetteringLine>>;
  name: string;
  school?: ReadonlyArray<SchoolLine>;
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
  example: LabelText;
  page: PhotoSize;
  portrait?: PhotoPlace;
  sheets: ReadonlyArray<LabelSheet>;
};

export type LetteringLine = LineLook & LineRoom;

type LineLook = {
  anchor: string;
  fill: string;
  left: number;
  middle: number;
  size: number;
  stroke?: string;
  strokeWidth?: number;
};

type LineRoom = { isUppercase?: boolean; room: number; transform?: string };

type LineText = { text: string };

type PhotoPlace = { height: number; left: number; top: number; width: number };

type PhotoSize = { height: number; width: number };

type SchoolLine = LineLook & LineText;

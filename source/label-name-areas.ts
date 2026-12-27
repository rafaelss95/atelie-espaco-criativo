import areas from '#source/label-name-areas.json';

export const areaByShape: ReadonlyMap<string, NameArea> = new Map<string, NameArea>(
  Object.entries(areas),
);

export type LabelInk = { fill: string; stroke?: string; strokeWidth?: number };

export type NameArea = {
  breaks: ReadonlyArray<NameBreak>;
  brokenClassTop: number;
  classInk?: LabelInk;
  classSize: number;
  classTop: number;
  isClassUppercase?: boolean;
  isNameUppercase?: boolean;
  left: number;
  nameInk?: LabelInk;
  nameSize: number;
  nameTop: number;
  room: number;
  school?: SchoolLine;
};

type NameBreak = { lineCount: number; size: number };

type SchoolLine = { middle: number; size: number; text: string };

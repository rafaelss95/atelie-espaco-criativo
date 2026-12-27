import shades from '#source/label-shades.json';

export const labelShades: ReadonlyMap<string, LabelShade> = new Map<string, LabelShade>(
  Object.entries(shades),
);

export type LabelShade = { left: number; lights: ReadonlyArray<number>; top: number };

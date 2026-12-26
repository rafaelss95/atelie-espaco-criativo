const letters = {
  bigE: {
    strokes: ['M46 4C32 3 19 4 7 5C7 36 6 66 6 97C20 99 34 98 49 95', 'M7 50C19 50 30 49 41 47'],
    width: 50,
  },
  bigL: { strokes: ['M8 3C8 34 7 66 6 96C20 98 35 98 50 94'], width: 50 },
  smallA: {
    strokes: ['M46 52C38 40 12 40 7 66C3 92 24 104 38 90C44 84 46 70 47 46C46 64 45 84 54 97'],
    width: 54,
  },
  smallI: { strokes: ['M8 46C8 64 7 82 9 97', 'M8 22L8.1 22.1'], width: 10 },
  smallL: { strokes: ['M8 3C8 34 6 66 9 97'], width: 10 },
  smallN: { strokes: ['M7 46C8 64 7 82 7 97C7 72 17 45 34 46C50 48 45 74 48 97'], width: 48 },
  smallO: { strokes: ['M30 46C12 44 3 64 7 80C12 102 43 102 49 78C53 58 45 47 30 46'], width: 50 },
  smallZ: { strokes: ['M7 48C20 48 32 48 45 46C33 64 20 80 7 96C21 98 34 97 48 94'], width: 48 },
} as const satisfies Record<string, Letter>;
export const nameSheet = { baseline: 100, height: 116, letterGap: 14, top: -8 } as const;
export const writtenNames = [
  write('bigL', 'smallA', 'smallI', 'smallL', 'smallA'),
  write('bigE', 'smallN', 'smallZ', 'smallO'),
];

function write(...name: ReadonlyArray<keyof typeof letters>): WrittenName {
  let width = 0;
  const written = name.map((letter) => {
    const start = width;
    width += letters[letter].width + nameSheet.letterGap;
    return { start, strokes: letters[letter].strokes };
  });
  return { letters: written, width };
}

type Letter = { strokes: ReadonlyArray<string>; width: number };

type WrittenLetter = { start: number; strokes: ReadonlyArray<string> };

export type WrittenName = { letters: ReadonlyArray<WrittenLetter>; width: number };

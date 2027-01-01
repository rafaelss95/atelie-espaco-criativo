const letters = {
  bigL: { strokes: ['M8 3C8 34 7 66 6 96C20 98 35 98 50 94'], width: 50 },
  smallA: {
    strokes: ['M46 52C38 40 12 40 7 66C3 92 24 104 38 90C44 84 46 70 47 46C46 64 45 84 54 97'],
    width: 54,
  },
  smallI: { strokes: ['M8 46C8 64 7 82 9 97', 'M8 22L8.1 22.1'], width: 10 },
  smallL: { strokes: ['M8 3C8 34 6 66 9 97'], width: 10 },
} as const satisfies Record<string, Letter>;
export const nameSheet = { baseline: 100, height: 116, letterGap: 14, top: -8 } as const;
export const writtenName = write('bigL', 'smallA', 'smallI', 'smallL', 'smallA');

function write(...names: ReadonlyArray<keyof typeof letters>): WrittenName {
  let width = 0;
  const written = names.map((letter) => {
    const start = width;
    width += letters[letter].width + nameSheet.letterGap;
    return { start, strokes: letters[letter].strokes };
  });
  return { letters: written, width };
}

type Letter = { strokes: ReadonlyArray<string>; width: number };

type WrittenLetter = { start: number; strokes: ReadonlyArray<string> };

export type WrittenName = { letters: ReadonlyArray<WrittenLetter>; width: number };

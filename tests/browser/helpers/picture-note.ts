import type { Locator } from '@playwright/test';
import { expect } from '@playwright/test';

const NOTE_GAP_IN_PIXELS = 8;

export async function expectNoteInCorner(note: Locator): Promise<void> {
  expect(await note.evaluate(readCornerGaps)).toStrictEqual({
    bottom: NOTE_GAP_IN_PIXELS,
    left: NOTE_GAP_IN_PIXELS,
  });
}

function readCornerGaps(note: Element): CornerGaps {
  const box = note.getBoundingClientRect();
  const picture = note.parentElement?.getBoundingClientRect() ?? box;
  return {
    bottom: Math.round(picture.bottom - box.bottom),
    left: Math.round(box.left - picture.left),
  };
}

type CornerGaps = { bottom: number; left: number };

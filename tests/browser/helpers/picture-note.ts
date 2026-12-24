import type { Locator } from '@playwright/test';
import { expect } from '@playwright/test';
import { boxOf } from '#tests/browser/helpers/boxes';

const NOTE_GAP_IN_PIXELS = 8;

export async function expectNoteInCorner(note: Locator): Promise<void> {
  const box = await boxOf(note);
  const picture = await boxOf(note.locator('..'));
  const bottom = Math.round(picture.y + picture.height - box.y - box.height);
  const right = Math.round(picture.x + picture.width - box.x - box.width);
  expect({ bottom, right }).toEqual({ bottom: NOTE_GAP_IN_PIXELS, right: NOTE_GAP_IN_PIXELS });
}

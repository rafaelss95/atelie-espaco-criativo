import type { Locator } from '@playwright/test';

export const TALL_RATIO = 1.3;

export function photoRatio(picture: Locator): Promise<number> {
  return picture.evaluate((image) =>
    image instanceof HTMLImageElement ? image.naturalHeight / image.naturalWidth : 0,
  );
}

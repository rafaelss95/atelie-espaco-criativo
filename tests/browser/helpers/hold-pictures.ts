import type { Locator, Page } from '@playwright/test';
import { holdFiles } from '#tests/browser/helpers/hold-files';

export function holdPictures(page: Page): Promise<() => void> {
  return holdFiles(page, /\.(?:avif|webp)$/u);
}

export function isPictureDrawn(picture: Locator): Promise<boolean> {
  return picture.evaluate(isDrawn);
}

function isDrawn(photo: HTMLImageElement | SVGElement): boolean {
  return photo instanceof HTMLImageElement && photo.complete && photo.naturalWidth > 0;
}

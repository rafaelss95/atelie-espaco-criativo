import type { Locator, Page } from '@playwright/test';

export async function holdPictures(page: Page): Promise<() => void> {
  const { promise: permission, resolve } = Promise.withResolvers<boolean>();
  await page.route(/\.(?:avif|webp)$/u, async (route) => {
    await permission;
    await route.continue();
  });
  return () => {
    resolve(true);
  };
}

export function isPictureDrawn(picture: Locator): Promise<boolean> {
  return picture.evaluate(isDrawn);
}

function isDrawn(photo: HTMLImageElement | SVGElement): boolean {
  return photo instanceof HTMLImageElement && photo.complete && photo.naturalWidth > 0;
}

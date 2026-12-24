import type { Page } from '@playwright/test';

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

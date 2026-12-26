import type { Page } from '@playwright/test';

export async function holdFiles(page: Page, files: RegExp): Promise<() => void> {
  const { promise: permission, resolve } = Promise.withResolvers<boolean>();
  await page.route(files, async (route) => {
    await permission;
    await route.continue();
  });
  return () => {
    resolve(true);
  };
}

export function holdScripts(page: Page): Promise<() => void> {
  return holdFiles(page, /\.js$/u);
}

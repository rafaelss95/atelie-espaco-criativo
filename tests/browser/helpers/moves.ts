import type { Page } from '@playwright/test';

const MOVED_PARTS_STORAGE_KEY = 'moved-parts';

export async function movedParts(page: Page): Promise<ReadonlyArray<string>> {
  const parts = await page.evaluate((key) => sessionStorage.getItem(key), MOVED_PARTS_STORAGE_KEY);
  return parts?.split(' ') ?? [];
}

export async function watchMoves(page: Page): Promise<void> {
  await page.addInitScript((key) => {
    for (const start of ['animationstart', 'transitionrun']) {
      document.addEventListener(start, ({ target }) => {
        if (target instanceof HTMLElement && target.dataset.part != null) {
          const parts = sessionStorage.getItem(key);
          sessionStorage.setItem(key, [parts ?? [], target.dataset.part].flat().join(' '));
        }
      });
    }
  }, MOVED_PARTS_STORAGE_KEY);
}

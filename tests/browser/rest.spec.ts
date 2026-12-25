import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { holdPictures } from '#tests/browser/helpers/hold-pictures';
import { scrollToEnd } from '#tests/browser/helpers/scroll';

test('the endless motion rests while its part is off the screen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const gift = page.locator('[data-part="label-gift"]');
  const start = page.locator('[data-part="start"]');
  await expect.poll(() => endlessCount(start)).toBeGreaterThan(0);
  await expect.poll(() => endlessCount(gift)).toBe(0);
  await gift.scrollIntoViewIfNeeded();
  await expect.poll(() => endlessCount(gift)).toBeGreaterThan(0);
  await scrollToEnd(page);
  await expect.poll(() => endlessCount(gift)).toBe(0);
  await expect.poll(() => endlessCount(start)).toBe(0);
});

test('the pencil of a photo that loads rests while its card is off the screen', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await holdPictures(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const card = page.locator('[data-part="school-label-link"]').last();
  await expect.poll(() => endlessCount(card)).toBe(0);
  await card.scrollIntoViewIfNeeded();
  await expect.poll(() => endlessCount(card)).toBeGreaterThan(0);
});

function endlessCount(part: Locator): Promise<number> {
  return part.evaluate(countEndless);
}

function countEndless(element: Element): number {
  return element
    .getAnimations({ subtree: true })
    .filter(
      ({ effect, playState }) =>
        playState === 'running' &&
        effect?.getComputedTiming().iterations === Number.POSITIVE_INFINITY,
    ).length;
}

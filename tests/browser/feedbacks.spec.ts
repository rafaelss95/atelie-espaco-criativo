import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { boxOf } from '#tests/browser/helpers/boxes';

const slideOptions = { timeout: 9000 };

test('the feedback slides on its own, also after a tap', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const carousel = await openFeedbacks(page);
  await expect.poll(() => scrollOf(carousel), slideOptions).toBeGreaterThan(0);
  await carousel.click();
  await page.mouse.move(0, 0);
  const tapped = await scrollOf(carousel);
  await expect.poll(() => scrollOf(carousel), slideOptions).not.toBe(tapped);
});

test('the feedback passes on its own with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const carousel = await openFeedbacks(page);
  await expect.poll(() => scrollOf(carousel), slideOptions).toBeGreaterThan(0);
});

test('the feedback scrolls by hand', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const carousel = await openFeedbacks(page);
  await expect(carousel).toHaveCSS('overflow-x', 'auto');
  await expect(carousel).toHaveCSS('overflow-y', 'hidden');
  await carousel.press('ArrowRight');
  await expect.poll(() => scrollOf(carousel)).toBeGreaterThan(0);
});

test('the feedback starts again after the last one', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const carousel = await openFeedbacks(page);
  await carousel.evaluate((element) => {
    element.scrollTo({ behavior: 'instant', left: element.scrollWidth });
  });
  await expect(carousel.getByRole('article').last()).toBeInViewport();
  await expect.poll(() => scrollOf(carousel), slideOptions).toBe(0);
});

async function openFeedbacks(page: Page): Promise<Locator> {
  await page.goto('/');
  const carousel = page.locator('[data-part="feedback-carousel"]');
  await expect(carousel.getByRole('article').first()).toBeAttached();
  await carousel.scrollIntoViewIfNeeded();
  return carousel;
}

async function scrollOf(carousel: Locator): Promise<number> {
  const card = await boxOf(carousel.getByRole('article').first());
  const frame = await boxOf(carousel);
  return Math.round(frame.x - card.x);
}

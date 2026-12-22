import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { boxOf } from '#tests/browser/helpers/boxes';

const POLL_IN_MILLISECONDS = 50;
const SEVERAL_SLIDES_IN_MILLISECONDS = 9000;
const SLIDE_MINIMUM_IN_MILLISECONDS = 700;
const slideOptions = { intervals: [POLL_IN_MILLISECONDS], timeout: 9000 };

test('the feedback slides on its own, also after a tap', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const carousel = await openFeedbacks(page);
  await expect.poll(() => scrollOf(carousel), slideOptions).toBeGreaterThan(0);
  await carousel.click();
  await page.mouse.move(0, 0);
  const tapped = await scrollOf(carousel);
  await expect.poll(() => scrollOf(carousel), slideOptions).not.toBe(tapped);
});

test('the feedback slides slowly enough to be seen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openFeedbacks(page);
  const sliding = page.locator('[data-part="feedback-carousel"][data-sliding]');
  await expect.poll(() => sliding.count(), slideOptions).toBe(1);
  const startedAt = Date.now();
  await expect.poll(() => sliding.count(), slideOptions).toBe(0);
  const duration = Date.now() - startedAt;
  expect(duration).toBeGreaterThan(SLIDE_MINIMUM_IN_MILLISECONDS);
});

test('the feedback passes on its own with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const carousel = await openFeedbacks(page);
  await expect.poll(() => scrollOf(carousel), slideOptions).toBeGreaterThan(0);
});

test('the feedback waits while it is off the screen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('/');
  const carousel = page.locator('[data-part="feedback-carousel"]');
  await expect(carousel.getByRole('article').first()).toBeAttached();
  await page.clock.runFor(SEVERAL_SLIDES_IN_MILLISECONDS);
  expect(await scrollOf(carousel)).toBe(0);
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
  await carousel.getByRole('article').last().scrollIntoViewIfNeeded();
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

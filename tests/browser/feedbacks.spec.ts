import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { boxOf, centerOf } from '#tests/browser/helpers/boxes';

const COPIES_PER_CARD = 2;
const DRAG_IN_PIXELS = 120;
const EDGE_TOLERANCE_IN_PIXELS = 2;

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`the feedbacks run without a stop, motion ${reducedMotion} @safari`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    const carousel = await openFeedbacks(page);
    await expect.poll(() => distanceOf(carousel)).toBeGreaterThan(0);
    const steps = await stepsOf(carousel);
    expect(Math.min(...steps)).toBeGreaterThan(0);
  });
}

test('the end of the feedbacks meets the start without a jump @safari', async ({ page }) => {
  const carousel = await openFeedbacks(page);
  await carousel.focus();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => distanceOf(carousel)).toBe(0);
  const count = await carousel.getByRole('article').count();
  const before = await boxOf(trackOf(carousel));
  for (let card = 0; card < count; card += 1) {
    await page.keyboard.press('ArrowRight');
  }
  const after = await boxOf(trackOf(carousel));
  expect(Math.abs(after.x - before.x)).toBeLessThanOrEqual(EDGE_TOLERANCE_IN_PIXELS);
  const copies = carousel.locator('[aria-hidden="true"][data-variant="feedback"]');
  const copy = await boxOf(copies.first());
  const first = await boxOf(carousel.getByRole('article').first());
  expect(Math.abs(copy.x - first.x - before.width / COPIES_PER_CARD)).toBeLessThanOrEqual(
    EDGE_TOLERANCE_IN_PIXELS,
  );
});

test('the feedbacks follow the hand and wait while it holds them', async ({ page }) => {
  const carousel = await holdFeedbacks(page);
  const before = await boxOf(trackOf(carousel));
  const { left, top } = centerOf(await boxOf(carousel));
  await page.mouse.move(left - DRAG_IN_PIXELS, top);
  const after = await boxOf(trackOf(carousel));
  expect(await distanceOf(carousel)).toBe(0);
  await page.mouse.up();
  expect(Math.abs(before.x - after.x - DRAG_IN_PIXELS)).toBeLessThanOrEqual(
    EDGE_TOLERANCE_IN_PIXELS,
  );
});

test('the feedbacks glide on after a quick hand lets them go', async ({ page }) => {
  const carousel = await openFeedbacks(page);
  const { left, top } = centerOf(await boxOf(carousel));
  await expect(async () => {
    await page.mouse.move(left, top);
    await page.mouse.down();
    await page.mouse.move(left - DRAG_IN_PIXELS, top, { steps: 4 });
    await page.mouse.up();
    const released = await boxOf(trackOf(carousel));
    const travel = async (): Promise<number> => {
      const current = await boxOf(trackOf(carousel));
      return released.x - current.x;
    };
    await expect.poll(travel, { timeout: 1000 }).toBeGreaterThan(DRAG_IN_PIXELS);
  }).toPass();
});

test('the feedbacks run again after the hand leaves them', async ({ page }) => {
  const carousel = await holdFeedbacks(page);
  await page.mouse.up();
  await page.mouse.move(0, 0);
  await expect.poll(() => distanceOf(carousel)).toBeGreaterThan(0);
});

test('the arrow keys move the feedbacks and the copies stay silent', async ({ page }) => {
  const carousel = await openFeedbacks(page);
  await carousel.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => distanceOf(carousel)).toBe(0);
  const before = await boxOf(trackOf(carousel));
  await page.keyboard.press('ArrowRight');
  const after = await boxOf(trackOf(carousel));
  const card = await boxOf(carousel.getByRole('article').first());
  expect(Math.abs(before.x - after.x)).toBeGreaterThan(card.width);
  const copies = carousel.locator('[aria-hidden="true"][data-variant="feedback"]');
  await expect(copies).toHaveCount(await carousel.getByRole('article').count());
});

test('the feedbacks wait while they are off the screen', async ({ page }) => {
  await page.goto('/');
  const carousel = page.locator('[data-part="feedback-carousel"]');
  await expect(carousel.getByRole('article').first()).toBeAttached();
  await expect.poll(() => distanceOf(carousel)).toBe(0);
  await carousel.scrollIntoViewIfNeeded();
  await expect.poll(() => distanceOf(carousel)).toBeGreaterThan(0);
});

async function distanceOf(carousel: Locator): Promise<number> {
  const steps = await stepsOf(carousel);
  return Math.max(...steps.map((step) => Math.abs(step)));
}

async function holdFeedbacks(page: Page): Promise<Locator> {
  const carousel = await openFeedbacks(page);
  await carousel.hover();
  await page.mouse.down();
  await expect.poll(() => distanceOf(carousel)).toBe(0);
  return carousel;
}

async function openFeedbacks(page: Page): Promise<Locator> {
  await page.goto('/');
  const carousel = page.locator('[data-part="feedback-carousel"]');
  await expect(carousel.getByRole('article').first()).toBeAttached();
  await carousel.scrollIntoViewIfNeeded();
  return carousel;
}

function stepsOf(carousel: Locator): Promise<ReadonlyArray<number>> {
  return trackOf(carousel).evaluate(
    async (track, { frames, steps }) => {
      const places: number[] = [];
      for (let frame = 0; frame <= frames * steps; frame += 1) {
        await new Promise((resolve) => {
          requestAnimationFrame(resolve);
        });
        places.push(track.getBoundingClientRect().left);
      }
      const stops = places.filter((_place, index) => index % frames === 0);
      return stops.slice(1).map((stop, index) => (stops[index] ?? 0) - stop);
    },
    { frames: 10, steps: 5 },
  );
}

function trackOf(carousel: Locator): Locator {
  return carousel.locator('[data-part="feedback-track"]');
}

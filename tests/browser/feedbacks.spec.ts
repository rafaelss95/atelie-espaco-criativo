import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { boxOf, centerOf } from '#tests/browser/helpers/boxes';

const DRAG_IN_PIXELS = 120;
const EDGE_TOLERANCE_IN_PIXELS = 2;
const NEARLY_ONE_ROUND = 0.999;

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`the feedbacks run without a stop, motion ${reducedMotion} @safari`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    const carousel = await openFeedbacks(page);
    await expect.poll(() => playStateOf(carousel)).toBe('running');
    const steps = await stepsOf(carousel);
    expect(Math.min(...steps)).toBeGreaterThan(0);
  });
}

test('the end of the feedbacks meets the start without a jump @safari', async ({ page }) => {
  const carousel = await openFeedbacks(page);
  await expect.poll(() => playStateOf(carousel)).toBe('running');
  const first = carousel.getByRole('article').first();
  await holdAt(carousel, NEARLY_ONE_ROUND);
  const copies = carousel.locator('[aria-hidden="true"][data-variant="feedback"]');
  const copy = await boxOf(copies.first());
  const track = await boxOf(trackOf(carousel));
  await holdAt(carousel, 0);
  const start = await boxOf(first);
  const frame = await boxOf(carousel);
  expect(Math.abs(start.x - frame.x)).toBeLessThanOrEqual(EDGE_TOLERANCE_IN_PIXELS);
  expect(Math.abs(copy.x - start.x)).toBeLessThan(track.width * (1 - NEARLY_ONE_ROUND));
});

test('the feedbacks follow the hand and wait while it holds them', async ({ page }) => {
  const carousel = await openFeedbacks(page);
  await carousel.hover();
  await page.mouse.down();
  await expect.poll(() => playStateOf(carousel)).toBe('paused');
  const before = await boxOf(trackOf(carousel));
  const { left, top } = centerOf(await boxOf(carousel));
  await page.mouse.move(left - DRAG_IN_PIXELS, top);
  const after = await boxOf(trackOf(carousel));
  await page.mouse.up();
  expect(Math.abs(before.x - after.x - DRAG_IN_PIXELS)).toBeLessThanOrEqual(
    EDGE_TOLERANCE_IN_PIXELS,
  );
});

test('the arrow keys move the feedbacks and the copies stay silent', async ({ page }) => {
  const carousel = await openFeedbacks(page);
  await carousel.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => playStateOf(carousel)).toBe('paused');
  const before = await boxOf(trackOf(carousel));
  await page.keyboard.press('ArrowRight');
  const after = await boxOf(trackOf(carousel));
  const card = await boxOf(carousel.getByRole('article').first());
  expect(before.x - after.x).toBeGreaterThan(card.width);
  const copies = carousel.locator('[aria-hidden="true"][data-variant="feedback"]');
  await expect(copies).toHaveCount(await carousel.getByRole('article').count());
});

test('the feedbacks wait while they are off the screen', async ({ page }) => {
  await page.goto('/');
  const carousel = page.locator('[data-part="feedback-carousel"]');
  await expect(carousel.getByRole('article').first()).toBeAttached();
  await expect.poll(() => playStateOf(carousel)).toBe('paused');
  await carousel.scrollIntoViewIfNeeded();
  await expect.poll(() => playStateOf(carousel)).toBe('running');
});

function holdAt(carousel: Locator, share: number): Promise<void> {
  return trackOf(carousel).evaluate((track, part) => {
    const [animation] = track.getAnimations();
    animation?.pause();
    if (animation != null) {
      animation.currentTime = Number(animation.effect?.getTiming().duration) * part;
    }
  }, share);
}

async function openFeedbacks(page: Page): Promise<Locator> {
  await page.goto('/');
  const carousel = page.locator('[data-part="feedback-carousel"]');
  await expect(carousel.getByRole('article').first()).toBeAttached();
  await carousel.scrollIntoViewIfNeeded();
  return carousel;
}

function playStateOf(carousel: Locator): Promise<string | undefined> {
  return trackOf(carousel).evaluate((track) => {
    const [animation] = track.getAnimations();
    return animation?.playState;
  });
}

function stepsOf(carousel: Locator): Promise<number[]> {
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

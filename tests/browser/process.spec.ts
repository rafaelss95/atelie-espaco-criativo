import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { boxOf } from '#tests/browser/helpers/boxes';

const LANDING_TOLERANCE_IN_PIXELS = 1;
const landingSteps = { art: 1, pile: 2 };

test.describe('with motion', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
  });

  test('the steps wait for the visitor and end complete without moving the page', async ({
    page,
  }) => {
    const steps = stepsOf(page);
    await expect(steps).not.toHaveAttribute('data-playing');
    const { height } = await boxOf(steps);
    await steps.scrollIntoViewIfNeeded();
    await expect(steps).toHaveAttribute('data-playing', '');
    await expect.poll(() => pendingAnimations(steps), { timeout: 15_000 }).toBe(0);
    await expect(page.locator('[data-part="process-traveler"]')).toHaveCSS('opacity', '0');
    const after = await boxOf(steps);
    expect(after.height).toBe(height);
  });

  test('the texts of the steps show before the drawing starts', async ({ page }) => {
    const steps = stepsOf(page);
    await expect(steps).not.toHaveAttribute('data-playing');
    for (const step of await steps.getByRole('listitem').all()) {
      await expect(step.locator('[data-part="process-copy"]')).toHaveCSS('opacity', '1');
      await expect(step.locator('[data-part="process-number"]')).toHaveCSS('opacity', '1');
    }
  });

  test('the steps pause out of the screen', async ({ page }) => {
    const steps = stepsOf(page);
    await steps.scrollIntoViewIfNeeded();
    await expect(steps).toHaveAttribute('data-playing', '');
    await page.locator('[data-part="hero-stage"]').scrollIntoViewIfNeeded();
    await expect(steps).not.toHaveAttribute('data-playing');
    await expect(page.locator('[data-part="process-traveler"]')).toHaveCSS(
      'animation-play-state',
      'paused',
    );
  });
});

test('the steps play from the start each time the visitor comes back to them', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const steps = stepsOf(page);
  await steps.scrollIntoViewIfNeeded();
  const first = await pendingAnimations(steps);
  expect(first).toBeGreaterThan(0);
  await expect.poll(() => pendingAnimations(steps), { timeout: 15_000 }).toBe(0);
  await page.locator('[data-part="hero-stage"]').scrollIntoViewIfNeeded();
  await expect(steps).not.toHaveAttribute('data-playing');
  await expect.poll(() => pendingAnimations(steps)).toBe(first);
  await steps.scrollIntoViewIfNeeded();
  await expect(steps).toHaveAttribute('data-playing', '');
  await expect.poll(() => pendingAnimations(steps), { timeout: 15_000 }).toBe(0);
});

test('the label lands on the picture of each step', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const steps = stepsOf(page);
  await steps.scrollIntoViewIfNeeded();
  const drifts = await landingPlaces(steps).evaluateAll(watchDrifts, {
    duration: 6000,
    positions: Object.values(landingSteps),
  });
  for (const drift of drifts) {
    expect(drift).toBeLessThanOrEqual(LANDING_TOLERANCE_IN_PIXELS);
  }
});

test('the steps show complete and still with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const steps = stepsOf(page);
  expect(await pendingAnimations(steps)).toBe(0);
  await expect(page.locator('[data-part="process-traveler"]')).toHaveCSS('opacity', '0');
  for (const step of await steps.getByRole('listitem').all()) {
    await expect(step.locator('[data-part="process-picture"]')).toHaveCSS('opacity', '1');
  }
});

function landingPlaces(steps: Locator): Locator {
  return steps.locator(
    '[data-part="process-traveler"] [data-part="process-label"], [data-part="process-picture"]',
  );
}

function pendingAnimations(steps: Locator): Promise<number> {
  return steps.evaluate(
    (element) =>
      element.getAnimations({ subtree: true }).filter(({ playState }) => playState !== 'finished')
        .length,
  );
}

function stepsOf(page: Page): Locator {
  return page.locator('[data-part="process-steps"]');
}

function watchDrifts(
  parts: ReadonlyArray<HTMLElement | SVGElement>,
  watch: Watch,
): Promise<number[]> {
  const { duration, positions } = watch;
  const { promise, resolve } = Promise.withResolvers<number[]>();
  const startTime = performance.now();
  const label = parts.find((part) => part.dataset.part === 'process-label');
  const pictures = parts.filter((part) => part !== label);
  const drifts = positions.map(() => Infinity);
  const measure = (): void => {
    const landed = label?.getBoundingClientRect() ?? new DOMRect();
    for (const [index, position] of positions.entries()) {
      const target = pictures[position]?.getBoundingClientRect() ?? new DOMRect(Infinity);
      const drift = Math.hypot(landed.x - target.x, landed.y - target.y);
      drifts[index] = Math.min(drifts[index] ?? Infinity, drift);
    }
    if (performance.now() - startTime < duration) {
      requestAnimationFrame(measure);
      return;
    }
    resolve(drifts);
  };
  requestAnimationFrame(measure);
  return promise;
}

type Watch = { duration: number; positions: ReadonlyArray<number> };

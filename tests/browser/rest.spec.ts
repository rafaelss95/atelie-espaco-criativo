import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { scrollToEnd } from '#tests/browser/helpers/scroll';

test('the endless motion rests while its part is off the screen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const call = page.locator('[data-part="final-call-to-action"]');
  const facts = page.locator('[data-part="label-gift"]');
  const start = page.locator('[data-part="start"]');
  await expect.poll(() => endlessCount(start)).toBeGreaterThan(0);
  await expect.poll(() => endlessCount(call)).toBe(0);
  await scrollToEnd(page);
  await expect.poll(() => endlessCount(call)).toBeGreaterThan(0);
  await expect.poll(() => endlessCount(facts)).toBe(0);
  await expect.poll(() => endlessCount(start)).toBe(0);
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

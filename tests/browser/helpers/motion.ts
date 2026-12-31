import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';

const POLL_TIME_IN_MILLISECONDS = 20;
const PLAYFUL_PARTS = '[data-part="school-child"], [data-part="shine"]';
export const withoutMotion = { contextOptions: { reducedMotion: 'reduce' } } as const;

export async function settle(locator: Locator): Promise<void> {
  await locator.evaluate(drawFrame);
  await expect
    .poll(() => locator.or(locator.locator(PLAYFUL_PARTS)).evaluateAll(movingParts), {
      intervals: [POLL_TIME_IN_MILLISECONDS],
    })
    .toStrictEqual([]);
}

export async function settlePage(page: Page): Promise<void> {
  await settle(page.locator('html'));
}

function drawFrame(): Promise<number> {
  return new Promise((resolve) => {
    requestAnimationFrame(resolve);
  });
}

function movingParts([root, ...playfulParts]: ReadonlyArray<Element>): string[] {
  if (root == null) {
    return ['no part yet'];
  }
  return root.getAnimations({ subtree: true }).flatMap(({ effect, playState }) => {
    const target = effect instanceof KeyframeEffect ? effect.target : null;
    const isLasting = effect?.getComputedTiming().iterations === Number.POSITIVE_INFINITY;
    const isPlayful = playfulParts.some((part) => part.contains(target));
    return playState === 'running' && !isLasting && !isPlayful
      ? [target?.getAttribute('class') ?? 'a part']
      : [];
  });
}

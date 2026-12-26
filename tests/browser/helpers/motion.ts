import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';

const POLL_TIME_IN_MILLISECONDS = 20;
export const withoutMotion = { contextOptions: { reducedMotion: 'reduce' } } as const;

export async function settle(locator: Locator): Promise<void> {
  await locator.evaluate(drawFrame);
  await expect
    .poll(() => locator.evaluate(movingParts), { intervals: [POLL_TIME_IN_MILLISECONDS] })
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

function movingParts(root: Element): string[] {
  return root.getAnimations({ subtree: true }).flatMap(({ effect, playState }) => {
    const target = effect instanceof KeyframeEffect ? effect.target : null;
    const isLasting = effect?.getComputedTiming().iterations === Number.POSITIVE_INFINITY;
    const isPlayful = target?.closest('[data-part="school-child"], [data-part="shine"]') != null;
    return playState === 'running' && !isLasting && !isPlayful
      ? [target?.getAttribute('class') ?? 'a part']
      : [];
  });
}

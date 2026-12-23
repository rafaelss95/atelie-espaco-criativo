import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';

export async function settle(locator: Locator): Promise<void> {
  await expect.poll(() => locator.evaluate(isMoving)).toBe(false);
}

export async function settlePage(page: Page): Promise<void> {
  await settle(page.locator('html'));
}

function isMoving(root: Element): boolean {
  return root.getAnimations({ subtree: true }).some(({ effect, playState }) => {
    const target = effect instanceof KeyframeEffect ? effect.target : null;
    const isLasting = effect?.getComputedTiming().iterations === Number.POSITIVE_INFINITY;
    const isPlayful = target?.closest('[data-part="school-child"]') != null;
    return playState === 'running' && !isLasting && !isPlayful;
  });
}

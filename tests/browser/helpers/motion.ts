import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';

export async function settle(locator: Locator): Promise<void> {
  await expect
    .poll(() =>
      locator.evaluate((element) =>
        element
          .getAnimations({ subtree: true })
          .some(
            (animation) =>
              animation.playState === 'running' &&
              animation.effect?.getComputedTiming().iterations !== Number.POSITIVE_INFINITY,
          ),
      ),
    )
    .toBe(false);
}

export async function settlePage(page: Page): Promise<void> {
  await settle(page.locator('html'));
}

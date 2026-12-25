import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { settle } from '#tests/browser/helpers/motion';

const END_TOLERANCE_IN_PIXELS = 1;
const STEP_IN_MILLISECONDS = 1000;

export async function scrollToEnd(page: Page): Promise<void> {
  const footer = page.getByRole('contentinfo');
  const main = page.getByRole('main');
  await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
  await expect(async () => {
    await main.focus();
    await main.press('End');
    await settle(footer);
    await expect
      .poll(() => main.evaluate(roomBelow), { timeout: STEP_IN_MILLISECONDS })
      .toBeLessThanOrEqual(END_TOLERANCE_IN_PIXELS);
    await expect(footer).toBeInViewport({ ratio: 1, timeout: STEP_IN_MILLISECONDS });
  }).toPass();
}

function roomBelow({ clientHeight, scrollHeight, scrollTop }: Element): number {
  return scrollHeight - clientHeight - scrollTop;
}

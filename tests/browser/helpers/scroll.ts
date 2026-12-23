import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { settle } from '#tests/browser/helpers/motion';

const STEP_IN_MILLISECONDS = 1000;

export async function scrollToEnd(page: Page): Promise<void> {
  const footer = page.getByRole('contentinfo');
  const main = page.getByRole('main');
  await expect(page.locator('body')).toHaveAttribute('data-store-ready', 'true');
  await expect(async () => {
    await main.focus();
    await main.press('End');
    await settle(footer);
    await expect(main).toHaveAttribute('data-scroll-end', '', { timeout: STEP_IN_MILLISECONDS });
    await expect(footer).toBeInViewport({ ratio: 1, timeout: STEP_IN_MILLISECONDS });
  }).toPass();
}

import type { Page } from '@playwright/test';

export async function enlargeText(page: Page): Promise<void> {
  await page.addStyleTag({ content: 'body { text-size-adjust: 200%; }' });
}

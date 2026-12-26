import type { Page } from '@playwright/test';

export async function chooseLargeBrowserFont(page: Page): Promise<void> {
  const session = await page.context().newCDPSession(page);
  await session.send('Page.enable');
  await session.send('Page.setFontSizes', { fontSizes: { fixed: 26, standard: 32 } });
}

export async function enlargeText(page: Page): Promise<void> {
  await page.addStyleTag({ content: 'body { text-size-adjust: 200%; }' });
}

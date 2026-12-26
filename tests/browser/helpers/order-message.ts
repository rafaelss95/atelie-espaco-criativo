import type { Page } from '@playwright/test';

export async function orderMessage(page: Page): Promise<string> {
  const link = page.locator('[data-part="label-order-link"]');
  const address = new URL((await link.getAttribute('href')) ?? '');
  return address.searchParams.get('text') ?? '';
}

import { expect, test } from '@playwright/test';

test('the home highlights link to product pages that exist', async ({ page, request }) => {
  await page.goto('/');
  const highlights = page.locator('[data-part="product-highlight"]:visible');
  await expect(highlights.first()).toBeVisible();
  for (const highlight of await highlights.all()) {
    await expect(highlight.locator('[data-part="product-highlight-title"]')).not.toBeEmpty();
    await expect(highlight.locator('img')).toBeVisible();
    const address = (await highlight.getAttribute('href')) ?? '';
    expect(address).toMatch(/^\/produtos\/[a-z\d-]+$/u);
    const response = await request.get(address);
    expect(response.ok()).toBe(true);
  }
});

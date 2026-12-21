import { expect, test } from '@playwright/test';

for (const path of ['/', '/catalogo', '/404.html']) {
  test(`the font of the shop applies on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('[data-part="font-stylesheet"]')).toHaveAttribute('media', 'all');
  });
}

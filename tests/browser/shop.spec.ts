import { expect, test } from '@playwright/test';
import { instagramUrl, shop } from '#source/shop';

test('home JSON-LD Shop lists Instagram in sameAs', async ({ page }) => {
  await page.goto('/');
  const text = await page.locator('script[type="application/ld+json"]').textContent();
  expect(JSON.parse(text ?? '{}')).toMatchObject({
    '@type': 'Store',
    sameAs: [instagramUrl],
    telephone: `+${shop.whatsapp}`,
  });
  expect(text).not.toContain('aggregateRating');
});

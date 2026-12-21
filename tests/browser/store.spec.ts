import { expect, test } from '@playwright/test';
import { store } from '#source/store';

test('home JSON-LD Store lists Instagram and Shopee in sameAs', async ({ page }) => {
  await page.goto('/');
  const text = await page.locator('script[type="application/ld+json"]').textContent();
  expect(JSON.parse(text ?? '{}')).toMatchObject({
    '@type': 'Store',
    sameAs: [store.instagram.url, store.shopee.url],
    telephone: `+${store.whatsapp.number}`,
  });
  expect(text).not.toContain('aggregateRating');
});

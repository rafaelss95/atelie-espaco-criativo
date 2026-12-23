import { expect, test } from '@playwright/test';
import { instagramUrl, store } from '#source/store';

test('home JSON-LD Store lists Instagram in sameAs', async ({ page }) => {
  await page.goto('/');
  const text = await page.locator('script[type="application/ld+json"]').textContent();
  expect(JSON.parse(text ?? '{}')).toMatchObject({
    '@type': 'Store',
    sameAs: [instagramUrl],
    telephone: `+${store.whatsapp.number}`,
  });
  expect(text).not.toContain('aggregateRating');
});

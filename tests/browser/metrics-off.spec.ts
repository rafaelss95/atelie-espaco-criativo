import { expect, test } from '@playwright/test';
import { CookieChoice } from '#source/cookie-choice';
import { PRIVACY_PATH } from '#source/privacy-path';
import { visitorOptions, watchMetrics } from '#tests/browser/helpers/metrics-visit';

test.use(visitorOptions);

test('without identifiers no page asks or calls another site', async ({ page }) => {
  const visit = await watchMetrics(page, CookieChoice.ACCEPTED);
  for (const path of ['/', '/catalogo/kit-basico', PRIVACY_PATH]) {
    await page.goto(path);
    await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
    await expect(page.locator('[data-part="cookie-banner"]')).toHaveCount(0);
  }
  expect(visit.hosts).toStrictEqual([]);
});

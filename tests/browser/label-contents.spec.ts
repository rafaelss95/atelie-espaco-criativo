import { expect, test } from '@playwright/test';
import { boxOf } from '#tests/browser/helpers/boxes';
import { desktopViewport, phoneViewport } from '#tests/browser/helpers/viewports';

const EDGE_IN_PIXELS = 1;
const giftsBySlug = { chaveiro: 0, 'kit-completo': 2, 'kit-maternal': 1 };

for (const [slug, giftCount] of Object.entries(giftsBySlug)) {
  test(`the page of ${slug} draws every keychain that comes as a gift`, async ({ page }) => {
    await page.goto(`/etiquetas/${slug}`);
    const facts = page.locator('[data-part="school-label-facts"]');
    await expect(facts).toBeVisible();
    await expect(facts.locator('[data-part="label-gifts"] img')).toHaveCount(giftCount);
  });
}

test('the picture and what comes in the kit share one card on a wide screen', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto('/etiquetas/kit-basico');
  const card = await boxOf(page.locator('[data-part="label-contents"]'));
  const facts = await boxOf(page.locator('[data-part="school-label-facts"]'));
  const picture = await boxOf(page.locator('[data-part="school-label-picture"]').first());
  expect(Math.abs(picture.y + picture.height - facts.y)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
  expect(facts.y + facts.height).toBeLessThanOrEqual(card.y + card.height);
});

test('the name and the price stay between the picture and the contents on a phone', async ({
  page,
}) => {
  await page.setViewportSize(phoneViewport);
  await page.goto('/etiquetas/kit-basico');
  const facts = await boxOf(page.locator('[data-part="school-label-facts"]'));
  const picture = await boxOf(page.locator('[data-part="school-label-picture"]').first());
  const summary = await boxOf(page.locator('[data-part="school-label-summary"]'));
  expect(summary.y).toBeGreaterThan(picture.y + picture.height);
  expect(facts.y).toBeGreaterThan(summary.y + summary.height);
});

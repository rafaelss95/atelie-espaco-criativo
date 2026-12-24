import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { PRIVACY_PATH } from '#source/privacy-topics';
import { boxOf } from '#tests/browser/helpers/boxes';
import { settlePage } from '#tests/browser/helpers/motion';
import { scrollToEnd } from '#tests/browser/helpers/scroll';
import { phoneViewport } from '#tests/browser/helpers/viewports';

const FIRST_KIT_NAME = 'Kit Maternal';
const LAST_KIT_NAME = 'Kit Completo';
const PLACE_TOLERANCE_IN_PIXELS = 12;

for (const way of ['link', 'browser']) {
  for (const address of ['/', '/#duvidas-frequentes']) {
    for (const name of ['Cartela avulsa mista', 'Chaveiro']) {
      test(`the ${way} goes back to ${name} on ${address}`, async ({ page }) => {
        await page.goto(address);
        await settlePage(page);
        const card = page.locator('[data-part="school-label-link"]').filter({ hasText: name });
        await card.scrollIntoViewIfNeeded();
        await settlePage(page);
        const before = await boxOf(card);
        await card.click();
        await goBack(page, way);
        await settlePage(page);
        const after = await boxOf(card);
        expect(Math.abs(after.y - before.y)).toBeLessThan(PLACE_TOLERANCE_IN_PIXELS);
      });
    }
  }

  test(`the ${way} goes back to the kit that was open on a phone`, async ({ page }) => {
    await page.setViewportSize(phoneViewport);
    await page.goto('/');
    const carousel = page.locator('[data-part="kit-carousel"]');
    const card = carousel.locator('[data-position]').filter({ hasText: LAST_KIT_NAME });
    await carousel.getByRole('link', { name: FIRST_KIT_NAME }).focus();
    await carousel.press('ArrowLeft');
    await expect(card).toBeInViewport({ ratio: 1 });
    await card.getByRole('link').click();
    await goBack(page, way);
    await expect(card).toBeInViewport({ ratio: 1 });
  });
}

test('the browser goes back to the end of the privacy policy', async ({ page }) => {
  await page.goto(PRIVACY_PATH);
  await scrollToEnd(page);
  const link = page.locator('[data-part="privacy-policy"] [data-part="back-link"]').last();
  const before = await boxOf(link);
  await link.click();
  await expect(page.locator('[data-part="kit-carousel"]')).toBeVisible();
  await page.goBack();
  await expect(link).toBeVisible();
  await settlePage(page);
  const after = await boxOf(link);
  expect(Math.abs(after.y - before.y)).toBeLessThan(PLACE_TOLERANCE_IN_PIXELS);
});

async function goBack(page: Page, way: string): Promise<void> {
  const back = page.getByRole('link', { exact: true, name: copy.text.homeLinkLabel });
  await expect(back).toBeVisible();
  await (way === 'link' ? back.click() : page.goBack());
  await expect(page.locator('[data-part="kit-carousel"]')).toBeVisible();
}

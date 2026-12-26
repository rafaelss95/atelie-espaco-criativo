import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { boxOf } from '#tests/browser/helpers/boxes';
import { styleOf } from '#tests/browser/helpers/colors';
import { desktopViewport, phoneViewport, sizeName } from '#tests/browser/helpers/viewports';

const FINAL_ORDER = '[data-part="final-whatsapp"]:visible';
const HERO_ORDER = '[data-part="hero-whatsapp"]';
const ITEM_ORDER = '[data-part="label-order-link"]';
const mainOrders = [
  { order: FINAL_ORDER, path: '/' },
  { order: HERO_ORDER, path: '/' },
  { order: ITEM_ORDER, path: '/catalogo/kit-basico' },
];

for (const size of [phoneViewport, desktopViewport]) {
  for (const { order, path } of mainOrders) {
    test(`the letters and the icon of ${order} are larger than in the header at ${sizeName(
      size,
    )} @no-tablet`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto(path);
      const header = headerOrderOf(page);
      const main = page.locator(order);
      expect(await letterSizeOf(main)).toBeGreaterThan(await letterSizeOf(header));
      const mainIcon = await boxOf(main.locator('svg'));
      const headerIcon = await boxOf(header.locator('svg'));
      expect(mainIcon.height).toBeGreaterThan(headerIcon.height);
      const mainBox = await boxOf(main);
      const headerBox = await boxOf(header);
      expect(mainBox.height).toBeGreaterThan(headerBox.height);
      expect(mainBox.width).toBeGreaterThan(headerBox.width);
    });
  }
}

function headerOrderOf(page: Page): Locator {
  return page.getByRole('banner').locator('[data-size="compact"]');
}

async function letterSizeOf(button: Locator): Promise<number> {
  const size = await styleOf(button, 'font-size');
  return Number(size.replace('px', ''));
}

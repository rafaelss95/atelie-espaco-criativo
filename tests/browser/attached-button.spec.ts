import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, expectInsideScreen } from '#tests/browser/helpers/boxes';
import { styleOf } from '#tests/browser/helpers/colors';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const BORDER_IN_PIXELS = 2.5;
const FORM = '[data-part="label-form"]';
const ORDER = '[data-part="label-order-link"]';

for (const viewport of [desktopViewport, tabletViewport, phoneViewport, narrowPhoneViewport]) {
  test(`the order button follows the edges of its card at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const slug of ['kit-basico', 'cartela-avulsa', 'chaveiro']) {
      await page.goto(`/etiquetas/${slug}`);
      await expectAttached(page);
    }
  });
}

for (const viewport of [desktopViewport, tabletViewport, phoneViewport]) {
  test(`the total has its own line above the order button at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/etiquetas/kit-basico');
    const total = page.locator('[data-part="order-total"]');
    await expect(total).toContainText(copy.text.orderTotalNote);
    const order = await boxOf(page.locator(ORDER));
    const line = await boxOf(total);
    expect(line.y + line.height).toBeLessThanOrEqual(order.y);
    expect(line.width).toBe(order.width);
  });
}

test('a press on the order button changes its color and keeps its edges', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/etiquetas/kit-basico');
  const order = page.locator(ORDER);
  await order.scrollIntoViewIfNeeded();
  const colorAtRest = await styleOf(order, 'background-color');
  await order.hover();
  await page.mouse.down();
  await expect.poll(() => styleOf(order, 'background-color')).not.toBe(colorAtRest);
  await expectAttached(page);
});

test('the focus ring of the order button stays inside the card', async ({ page }) => {
  await page.goto('/etiquetas/kit-basico');
  const order = page.locator(ORDER);
  await page.locator('[name="label-extra"]').focus();
  await page.keyboard.press('Tab');
  await expect(order).toBeFocused();
  await expect(order).toHaveCSS('outline-style', 'solid');
  expect(await styleOf(order, 'outline-offset')).toMatch(/^-/u);
  await order.scrollIntoViewIfNeeded();
  await expectInsideScreen(order);
});

async function expectAttached(page: Page): Promise<void> {
  const form = await boxOf(page.locator(FORM));
  const order = await boxOf(page.locator(ORDER));
  expect(order.x - form.x).toBeLessThanOrEqual(BORDER_IN_PIXELS);
  expect(form.width - order.width).toBeLessThanOrEqual(BORDER_IN_PIXELS + BORDER_IN_PIXELS);
  expect(form.y + form.height - order.y - order.height).toBeLessThanOrEqual(BORDER_IN_PIXELS);
}

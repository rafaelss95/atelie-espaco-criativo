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
const END = '[data-part="order-end"]';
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

test('the total sits beside the order button on a computer and above it on a phone', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  await page.goto('/etiquetas/kit-basico');
  const total = page.locator('[data-part="order-total"]');
  await expect(total).toContainText(copy.text.orderTotalNote);
  const beside = { order: await boxOf(page.locator(ORDER)), total: await boxOf(total) };
  expect(beside.total.y).toBe(beside.order.y);
  expect(beside.total.x + beside.total.width).toBeLessThanOrEqual(beside.order.x);
  await page.setViewportSize(phoneViewport);
  const above = { order: await boxOf(page.locator(ORDER)), total: await boxOf(total) };
  expect(above.total.y + above.total.height).toBeLessThanOrEqual(above.order.y);
  expect(above.total.width).toBe(above.order.width);
});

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
  const end = await boxOf(page.locator(END));
  const form = await boxOf(page.locator(FORM));
  const order = await boxOf(page.locator(ORDER));
  expect(end.x - form.x).toBeLessThanOrEqual(BORDER_IN_PIXELS);
  expect(form.width - end.width).toBeLessThanOrEqual(BORDER_IN_PIXELS + BORDER_IN_PIXELS);
  expect(form.x + form.width - order.x - order.width).toBeLessThanOrEqual(BORDER_IN_PIXELS);
  expect(form.y + form.height - order.y - order.height).toBeLessThanOrEqual(BORDER_IN_PIXELS);
}

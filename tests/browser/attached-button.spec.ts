import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, centerOf, expectInsideScreen } from '#tests/browser/helpers/boxes';
import { styleOf } from '#tests/browser/helpers/colors';
import {
  desktopViewport,
  laptopViewport,
  narrowPhoneViewport,
  phoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const BORDER_IN_PIXELS = 2.5;
const EXTRA = '[data-part="student-checkbox"]';
const FORM = '[data-part="item-form"]';
const ORDER = '[data-part="label-order-link"]';
const PHOTO = '[data-part="item-page-contents"] [data-part="item-page-photos"]';
const ROOM_IN_PIXELS = 12;
const TOTAL = '[data-part="order-total"]';
const THUMBNAILS = '[data-part="item-page-contents"] [data-part="gallery-thumbnails"]';
const slugs = ['kit-basico', 'cartela-avulsa', 'chaveiro'];

for (const viewport of [tabletViewport, phoneViewport, narrowPhoneViewport]) {
  test(`the order button follows the edges of its card at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const slug of slugs) {
      await page.goto(`/catalogo/${slug}`);
      await expectAttached(page, FORM);
    }
  });
}

test('the order button follows the edges of its card below the total on a wide screen @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const slug of slugs) {
    await page.goto(`/catalogo/${slug}`);
    await expectAttached(page, TOTAL);
  }
});

test('the extra touches the total below it and ends with the order button @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const slug of [...slugs, 'adesivo-de-vinil']) {
    await page.goto(`/catalogo/${slug}`);
    const extra = page.locator(EXTRA);
    const order = await boxOf(page.locator(ORDER));
    const total = await boxOf(page.locator(TOTAL));
    const box = await boxOf(extra);
    expect(box.x + box.width, slug).toBeCloseTo(order.x + order.width, 1);
    expect(box.y + box.height, slug).toBeCloseTo(total.y, 1);
    await expect(extra, slug).toHaveCSS('border-width', '0px');
  }
});

test('the labels above the total keep the same room from its line and from the edge of the card @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const slug of ['kit-basico', 'cartela-avulsa']) {
    await page.goto(`/catalogo/${slug}`);
    const labels = await boxOf(page.locator(EXTRA).getByRole('img'));
    const total = await boxOf(page.locator(TOTAL));
    const roomBeside = total.x + total.width - labels.x - labels.width;
    expect(roomBeside, slug).toBeCloseTo(ROOM_IN_PIXELS, 1);
    expect(total.y - labels.y - labels.height, slug).toBeCloseTo(ROOM_IN_PIXELS, 1);
  }
});

for (const { items, viewport } of [
  { items: ['adesivo-de-vinil', 'chaveiro'], viewport: laptopViewport },
  { items: ['adesivo-de-vinil', ...slugs], viewport: desktopViewport },
]) {
  test(`the thumbnails at the foot of the card are as tall as the total and the order button at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const slug of items) {
      await page.goto(`/catalogo/${slug}`);
      const order = await boxOf(page.locator(ORDER));
      const photo = await boxOf(page.locator(PHOTO));
      const row = await boxOf(page.locator(THUMBNAILS));
      const thumbnail = await boxOf(page.locator(THUMBNAILS).getByRole('button').first());
      const total = await boxOf(page.locator(TOTAL));
      expect(photo.y + photo.height, slug).toBeCloseTo(total.y, 1);
      expect(row.y, slug).toBeCloseTo(total.y, 1);
      expect(row.y + row.height, slug).toBeCloseTo(order.y + order.height, 1);
      expect(centerOf(thumbnail).top, slug).toBeCloseTo(centerOf(row).top, 1);
    }
  });
}

test('the extra above the order button shares its sides @no-tablet', async ({ page }) => {
  await page.setViewportSize(laptopViewport);
  await page.goto('/catalogo/chaveiro');
  const extra = page.locator(EXTRA);
  const box = await boxOf(extra);
  const order = await boxOf(page.locator(ORDER));
  expect([box.x, box.width]).toStrictEqual([order.x, order.width]);
  await expect(extra).toHaveCSS('border-width', '0px');
});

for (const viewport of [desktopViewport, tabletViewport, phoneViewport]) {
  test(`the total has its own line above the order button at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/catalogo/kit-basico');
    const total = page.locator(TOTAL);
    await expect(total).toContainText(copy.text.orderTotalNote);
    const order = await boxOf(page.locator(ORDER));
    const line = await boxOf(total);
    expect(line.y + line.height).toBeLessThanOrEqual(order.y);
    expect(line.width).toBe(order.width);
  });
}

test('a press on the order button changes its color and keeps its edges', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/catalogo/kit-basico');
  const order = page.locator(ORDER);
  await order.scrollIntoViewIfNeeded();
  const colorAtRest = await styleOf(order, 'background-color');
  await order.hover();
  await page.mouse.down();
  await expect.poll(() => styleOf(order, 'background-color')).not.toBe(colorAtRest);
  await expectAttached(page, TOTAL);
});

test('the focus ring of the order button stays inside the card', async ({ page }) => {
  await page.goto('/catalogo/kit-basico');
  const order = page.locator(ORDER);
  await page.locator('[name="label-student"]').focus();
  await page.keyboard.press('Tab');
  await expect(order).toBeFocused();
  await expect(order).toHaveCSS('outline-style', 'solid');
  expect(await styleOf(order, 'outline-offset')).toMatch(/^-/u);
  await order.scrollIntoViewIfNeeded();
  await expectInsideScreen(order);
});

async function expectAttached(page: Page, column: string): Promise<void> {
  const form = await boxOf(page.locator(FORM));
  const order = await boxOf(page.locator(ORDER));
  const start = await boxOf(page.locator(column));
  const roomAfter = form.x + form.width - order.x - order.width;
  const roomBelow = form.y + form.height - order.y - order.height;
  expect(Math.abs(order.x - start.x)).toBeLessThanOrEqual(BORDER_IN_PIXELS);
  expect(Math.abs(roomAfter)).toBeLessThanOrEqual(BORDER_IN_PIXELS);
  expect(Math.abs(roomBelow)).toBeLessThanOrEqual(BORDER_IN_PIXELS);
}

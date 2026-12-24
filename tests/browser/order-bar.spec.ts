import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, centerOf, screenOf } from '#tests/browser/helpers/boxes';
import { styleOf } from '#tests/browser/helpers/colors';
import { scrollToEnd } from '#tests/browser/helpers/scroll';
import { desktopViewport, phoneViewport } from '#tests/browser/helpers/viewports';

const CENTER_TOLERANCE_IN_PIXELS = 1;
const KIT_PATH = '/etiquetas/kit-basico';
const SHEET_PATH = '/etiquetas/cartela-avulsa';
const THEME_NAME = 'Capivara';

test('a phone keeps the price and the order in sight @safari', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  await expect(barOf(page)).toBeInViewport({ ratio: 1 });
  await expect(barOf(page)).toContainText('R$ 32,90');
});

test('the order fills the whole foot of a phone @safari', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  const bar = barOf(page);
  await expect(bar).toBeInViewport({ ratio: 1 });
  const box = await boxOf(bar);
  const screen = await screenOf(page);
  expect(box.x).toBe(0);
  expect(box.width).toBe(screen.width);
  expect(box.y + box.height).toBe(screen.height);
});

test('the bar keeps its corners straight @safari', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  await expect(barOf(page)).toHaveCSS('border-radius', '0px');
});

test('the label and the price share the middle of the bar @safari', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  const bar = barOf(page);
  await expect(bar).toBeInViewport({ ratio: 1 });
  const middle = centerOf(await boxOf(bar)).left;
  const label = centerOf(await boxOf(labelOf(bar))).left;
  const price = centerOf(await boxOf(bar.locator('[data-part="chosen-total"]'))).left;
  expect(Math.abs(label - middle)).toBeLessThanOrEqual(CENTER_TOLERANCE_IN_PIXELS);
  expect(Math.abs(price - middle)).toBeLessThanOrEqual(CENTER_TOLERANCE_IN_PIXELS);
});

test('the price of the bar stands out from the label by its color @safari', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  const bar = barOf(page);
  const labelColor = await styleOf(labelOf(bar), 'color');
  await expect(bar.locator('[data-part="chosen-total"]')).not.toHaveCSS('color', labelColor);
});

test('the arrow stays at the right end of the bar @safari', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  const bar = barOf(page);
  await expect(bar).toBeInViewport({ ratio: 1 });
  const label = await boxOf(labelOf(bar));
  const arrow = await boxOf(bar.locator('svg'));
  const screen = await screenOf(page);
  const distanceToLabel = arrow.x - (label.x + label.width);
  const distanceToEnd = screen.width - (arrow.x + arrow.width);
  expect(distanceToEnd).toBeGreaterThan(0);
  expect(distanceToEnd).toBeLessThan(distanceToLabel);
});

test('the bar orders on WhatsApp what the shopper chose', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(SHEET_PATH);
  await page.getByRole('radio', { name: 'Vinil lavável' }).check();
  await page.getByRole('textbox', { name: copy.text.schoolLabelThemeLabel }).fill(THEME_NAME);
  const order = page.locator('[data-part="label-order-link"]');
  await expect(order).toHaveAttribute('href', new RegExp(THEME_NAME, 'u'));
  const href = await order.getAttribute('href');
  await expect(barOf(page)).toHaveAttribute('href', href ?? '');
  await expect(barOf(page)).toContainText(copy.text.orderOnWhatsAppLabel);
});

test('the bar stays away from the order button at the end of the page', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  await scrollToEnd(page);
  await expect(barOf(page)).toBeHidden();
  await expect(page.locator('[data-part="label-order-link"]')).toBeInViewport();
});

test('the bar shows the price of the chosen material', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(SHEET_PATH);
  await page.getByRole('radio', { name: 'Vinil lavável' }).check();
  await expect(barOf(page)).toContainText('R$ 20,00');
});

test('a wide screen has no bar', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(KIT_PATH);
  await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
  await expect(barOf(page)).toBeHidden();
});

function barOf(page: Page): Locator {
  return page.locator('[data-part="order-bar"]');
}

function labelOf(bar: Locator): Locator {
  return bar.getByText(copy.text.orderOnWhatsAppLabel);
}

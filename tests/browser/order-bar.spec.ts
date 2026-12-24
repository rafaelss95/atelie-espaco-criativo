import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, screenOf } from '#tests/browser/helpers/boxes';
import { scrollToEnd } from '#tests/browser/helpers/scroll';
import { desktopViewport, phoneViewport } from '#tests/browser/helpers/viewports';

const KIT_PATH = '/etiquetas/kit-basico';
const SHEET_PATH = '/etiquetas/cartela-avulsa';

test('a phone keeps the price and the order in sight @safari', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  await expect(barOf(page)).toBeInViewport({ ratio: 1 });
  await expect(barOf(page)).toContainText('R$ 32,90');
});

test('the order fills the whole foot of a phone @safari', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  const button = page.getByRole('button', { name: copy.text.orderBarLabel });
  await expect(button).toBeInViewport({ ratio: 1 });
  const box = await boxOf(button);
  const screen = await screenOf(page);
  expect(box.x).toBe(0);
  expect(box.width).toBe(screen.width);
  expect(box.y + box.height).toBe(screen.height);
});

test('the bar takes the shopper to the form and leaves @safari', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  await barOf(page).click();
  await expect(barOf(page)).toBeHidden();
  await expect(page.getByRole('textbox', { name: copy.text.fullNameLabel })).toBeInViewport();
  await expect
    .poll(async () => {
      const form = await boxOf(page.locator('[data-part="label-form"]'));
      const header = await boxOf(page.getByRole('banner'));
      return form.y - header.y - header.height;
    })
    .toBeGreaterThanOrEqual(0);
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

import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, centerOf, screenOf } from '#tests/browser/helpers/boxes';
import { styleOf } from '#tests/browser/helpers/colors';
import { holdScripts } from '#tests/browser/helpers/hold-files';
import { settle } from '#tests/browser/helpers/motion';
import { movedParts, watchMoves } from '#tests/browser/helpers/moves';
import { scrollToEnd } from '#tests/browser/helpers/scroll';
import {
  desktopViewport,
  largePhoneViewport,
  phoneViewport,
} from '#tests/browser/helpers/viewports';

const BAR_PART = 'order-bar';
const CENTER_TOLERANCE_IN_PIXELS = 1;
const KIT_PATH = '/catalogo/kit-basico';
const SHEET_NAME = 'Cartela avulsa mista';
const SHEET_PATH = '/catalogo/cartela-avulsa';
const THEME_NAME = 'Capivara';

test('the order fills the whole foot of a phone @safari @no-tablet', async ({ page }) => {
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

test('the bar is in its place before the scripts arrive @safari @no-tablet', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await watchMoves(page);
  const allowScripts = await holdScripts(page);
  await page.goto(KIT_PATH, { waitUntil: 'commit' });
  const bar = barOf(page);
  await expect(bar).toBeInViewport({ ratio: 1 });
  const before = await boxOf(bar);
  allowScripts();
  await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
  await settle(bar);
  expect(await boxOf(bar)).toStrictEqual(before);
  expect(await movedParts(page)).not.toContain(BAR_PART);
});

test('the bar comes from the home page in its place @safari @no-tablet', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await watchMoves(page);
  await page.goto('/');
  await page.locator('[data-part="item-card"]').filter({ hasText: SHEET_NAME }).click();
  await expect(barOf(page)).toBeInViewport({ ratio: 1 });
  await settle(barOf(page));
  expect(await movedParts(page)).not.toContain(BAR_PART);
});

test('the bar stays away when the shopper goes back to the end of an order @safari @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  await scrollToEnd(page);
  await expect(barOf(page)).toBeHidden();
  await page.getByRole('link', { exact: true, name: copy.text.homeLinkLabel }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-part="kit-carousel"]')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(KIT_PATH);
  await expect(page.locator('[data-part="label-order-link"]')).toBeInViewport();
  await expect(barOf(page)).toBeHidden();
});

test('the bar keeps its corners straight @safari @no-tablet', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  await expect(barOf(page)).toHaveCSS('border-radius', '0px');
});

test('the label and the price share the middle of the bar @safari @no-tablet', async ({ page }) => {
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

test('the price of the bar stands out from the label by its color @safari @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  const bar = barOf(page);
  const labelColor = await styleOf(labelOf(bar), 'color');
  await expect(bar.locator('[data-part="chosen-total"]')).not.toHaveCSS('color', labelColor);
});

test('the arrow stays at the right end of the bar @safari @no-tablet', async ({ page }) => {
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

test('the bar orders on WhatsApp what the shopper chose @no-tablet', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(SHEET_PATH);
  await page.getByRole('radio', { name: 'Vinil lavável' }).check();
  await themeOf(page).fill(THEME_NAME);
  const order = page.locator('[data-part="label-order-link"]');
  await expect(order).toHaveAttribute('href', new RegExp(THEME_NAME, 'u'));
  const href = await order.getAttribute('href');
  await expect(barOf(page)).toHaveAttribute('href', href ?? '');
  await expect(barOf(page)).toContainText(copy.text.orderLabel);
});

test('the bar stays in sight along the form until the order button @safari @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  await expect(barOf(page)).toBeInViewport({ ratio: 1 });
  const lastField = page.getByRole('textbox', { name: copy.text.observationsLabel });
  await lastField.scrollIntoViewIfNeeded();
  await expect(lastField).toBeInViewport({ ratio: 1 });
  await expect(page.locator('[data-part="label-order-link"]')).not.toBeInViewport();
  await expect(barOf(page)).toBeInViewport({ ratio: 1 });
});

test('the bar leaves the screen to the shopper who writes @safari @no-tablet', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  await expect(barOf(page)).toBeInViewport({ ratio: 1 });
  const theme = themeOf(page);
  await theme.fill(THEME_NAME);
  await expect(barOf(page)).toBeHidden();
  await theme.press('Tab');
  await expect(barOf(page)).toBeHidden();
  await page.getByRole('textbox', { name: copy.text.observationsLabel }).blur();
  await expect(barOf(page)).toBeInViewport({ ratio: 1 });
});

for (const place of ['[data-part="option-heading"]', '[name="label-material"]']) {
  test(`the bar waits for the end of a press on ${place} that ends the writing @safari @no-tablet`, async ({
    page,
  }) => {
    await pointAfterWriting(page, place);
    await page.mouse.down();
    await expect(themeOf(page)).not.toBeFocused();
    await expect(barOf(page)).toBeHidden();
    await page.setViewportSize(largePhoneViewport);
    await expect(barOf(page)).toHaveCSS('width', `${String(largePhoneViewport.width)}px`);
    await expect(barOf(page)).toBeHidden();
    await page.mouse.up();
    await expect(barOf(page)).toBeInViewport({ ratio: 1 });
  });
}

test('the bar comes back when a press that ends the writing opens a menu @no-tablet', async ({
  page,
}) => {
  await pointAfterWriting(page, '[data-part="option-heading"]');
  await page.mouse.down({ button: 'right' });
  await expect(themeOf(page)).not.toBeFocused();
  await expect(barOf(page)).toBeInViewport({ ratio: 1 });
});

test('the bar covers no choice that gets the focus @no-tablet', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(SHEET_PATH);
  const bar = barOf(page);
  await expect(bar).toBeInViewport({ ratio: 1 });
  const barBox = await boxOf(bar);
  const choice = page.getByRole('radio').first();
  await choice.focus();
  await expect.poll(() => endOf(choice)).toBeLessThanOrEqual(barBox.y);
});

test('the bar stays away from the order button at the end of the page @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  await scrollToEnd(page);
  await expect(barOf(page)).toBeHidden();
  await expect(page.locator('[data-part="label-order-link"]')).toBeInViewport();
});

test('the bar shows the price of the chosen material @no-tablet', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(SHEET_PATH);
  await page.getByRole('radio', { name: 'Vinil lavável' }).check();
  await expect(barOf(page)).toContainText('R$ 20,00');
});

test('a wide screen has no bar @no-tablet', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(KIT_PATH);
  await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
  await expect(barOf(page)).toBeHidden();
});

function barOf(page: Page): Locator {
  return page.locator(`[data-part="${BAR_PART}"]`);
}

async function endOf(locator: Locator): Promise<number> {
  const box = await boxOf(locator);
  return box.y + box.height;
}

function labelOf(bar: Locator): Locator {
  return bar.getByText(copy.text.orderLabel);
}

async function pointAfterWriting(page: Page, place: string): Promise<void> {
  await page.setViewportSize(phoneViewport);
  await page.goto(SHEET_PATH);
  await themeOf(page).fill(THEME_NAME);
  await expect(barOf(page)).toBeHidden();
  const pressed = page.locator(place).last();
  await pressed.scrollIntoViewIfNeeded();
  const { left, top } = centerOf(await boxOf(pressed));
  await page.mouse.move(left, top);
}

function themeOf(page: Page): Locator {
  return page.getByRole('textbox', { name: copy.text.schoolLabelThemeLabel });
}

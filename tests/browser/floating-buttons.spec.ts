import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import type { NamedBox } from '#tests/browser/helpers/boxes';
import { copy } from '#source/copy';
import {
  boxOf,
  screenOf,
  cursorAt,
  centerOf,
  expectInsideScreen,
  overlappingPairs,
} from '#tests/browser/helpers/boxes';
import { settle } from '#tests/browser/helpers/motion';
import { isPhone } from '#tests/browser/helpers/viewports';

const CENTER_TOLERANCE_IN_PIXELS = 4;
const HALF = 0.5;
const LABEL_GAP_LIMIT_IN_PIXELS = 10;
const LOW_AREA_RATIO = 0.5;
const PRESSED_SCALE = '0.94';
const RELEASE_ANIMATION = 'floating-button-release';
const SPACING_TOLERANCE_IN_PIXELS = 1;
const TARGET_SIZE_IN_PIXELS = 44;

test.beforeEach(async ({ page }) => {
  await page.route('https://wa.me/**', (route) => route.fulfill({ body: '' }));
  await page.goto('/');
});

test('the floating buttons stay apart, low, and large enough to tap @safari', async ({ page }) => {
  await showTopButton(page);
  const boxes = await floatingBoxes(page);
  const { height } = await screenOf(page);
  for (const { box, name } of boxes) {
    expect(box.width, name).toBeGreaterThanOrEqual(TARGET_SIZE_IN_PIXELS);
    expect(box.height, name).toBeGreaterThanOrEqual(TARGET_SIZE_IN_PIXELS);
    expect(centerOf(box).top, name).toBeGreaterThanOrEqual(
      height * LOW_AREA_RATIO - CENTER_TOLERANCE_IN_PIXELS,
    );
  }
  expect(overlappingPairs(boxes)).toEqual([]);
  for (const { box, name } of boxes) {
    expect(await cursorAt(page, centerOf(box)), name).toBe('pointer');
  }
});

test('WhatsApp floats with a label on wide screens and stays in the header on phones @no-tablet', async ({
  page,
}, information) => {
  const chat = floatingChat(page);
  if (isPhone(information)) {
    await expect(chat).toBeHidden();
    const header = page.getByRole('banner');
    await expect(header.locator('[data-order="whatsapp"]')).toBeInViewport();
    return;
  }
  const label = chat.getByText(copy.text.orderOnWhatsAppLabel);
  expect(await isReachable(label)).toBe(false);
  await chat.hover();
  await settle(chat);
  await expect(label).toHaveCSS('opacity', '1');
  expect(await isReachable(label)).toBe(true);
  const icon = await boxOf(chat.locator('svg'));
  const labelBox = await boxOf(label);
  expect(icon.x + icon.width).toBeLessThan(labelBox.x);
});

test('the WhatsApp icon stays in the middle of its button at rest @no-tablet', async ({
  page,
}, information) => {
  const chat = floatingChat(page);
  if (isPhone(information)) {
    await expect(chat).toBeHidden();
    return;
  }
  const button = centerOf(await boxOf(chat));
  const icon = centerOf(await boxOf(chat.locator('svg')));
  expect(Math.abs(icon.left - button.left)).toBeLessThanOrEqual(CENTER_TOLERANCE_IN_PIXELS);
  expect(Math.abs(icon.top - button.top)).toBeLessThanOrEqual(CENTER_TOLERANCE_IN_PIXELS);
});

test('the top button goes back to the start of the page', async ({ page }, information) => {
  await showTopButton(page);
  const top = page.getByRole('button', { name: copy.text.backToTopAriaLabel });
  await expect(top.locator('svg')).toBeVisible();
  if (isPhone(information)) {
    await top.tap();
  } else {
    await top.hover();
    await expect(top.getByText(copy.text.backToTopLabel, { exact: true })).toBeVisible();
    await settle(top);
    const label = top.getByText(copy.text.backToTopLabel, { exact: true });
    expect(await isReachable(label)).toBe(true);
    await expectInsideScreen(label);
    await top.click();
  }
  await expect(top).toBeHidden();
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
});

test('the floating WhatsApp leaves while the questions show their own button @mouse', async ({
  page,
}) => {
  const chat = floatingChat(page);
  const ask = page.getByRole('link', { name: copy.text.faqAskLabel });
  await ask.scrollIntoViewIfNeeded();
  await expect(chat).toBeHidden();
  await page.getByRole('heading', { level: 1 }).scrollIntoViewIfNeeded();
  await expect(chat).toBeVisible();
});

test('the floating WhatsApp leaves while the last call shows its own button @mouse', async ({
  page,
}) => {
  const chat = floatingChat(page);
  const call = page.getByRole('region', { name: copy.text.finalCallToActionHeading });
  await call.getByRole('link').scrollIntoViewIfNeeded();
  await expect(chat).toBeHidden();
  await page.getByRole('heading', { level: 1 }).scrollIntoViewIfNeeded();
  await expect(chat).toBeVisible();
});

test('WhatsApp opens without moving its icon or its box @mouse', async ({ page }) => {
  const chat = floatingChat(page);
  const icon = chat.locator('svg');
  const before = [await boxOf(chat), await boxOf(icon)];
  await chat.hover();
  expect([await boxOf(chat), await boxOf(icon)]).toEqual(before);
  await settle(chat);
  expect([await boxOf(chat), await boxOf(icon)]).toEqual(before);
});

test('the arrow of the top button rides to the left end and the box stays @mouse', async ({
  page,
}) => {
  await showTopButton(page);
  const top = topButton(page);
  const rest = await boxOf(top);
  const drift = centerOf(await boxOf(top.locator('svg'))).left - centerOf(rest).left;
  expect(Math.abs(drift)).toBeLessThanOrEqual(HALF);
  await top.hover();
  await settle(top);
  expect(await boxOf(top)).toEqual(rest);
  const icon = await boxOf(top.locator('svg'));
  const label = await boxOf(top.getByText(copy.text.backToTopLabel, { exact: true }));
  expect(icon.x + icon.width).toBeLessThan(label.x);
});

test('the open floating buttons share one spacing @mouse', async ({ page }) => {
  await showTopButton(page);
  for (const button of [floatingChat(page), topButton(page)]) {
    await button.hover();
    await settle(button);
    const pill = await boxOf(button.locator('[data-part="floating-pill"]'));
    const icon = await boxOf(button.locator('svg path').first());
    const label = await boxOf(button.locator('[data-part="floating-label"]'));
    const start = icon.x - pill.x;
    const end = pill.x + pill.width - label.x - label.width;
    expect(Math.abs(start - end)).toBeLessThanOrEqual(SPACING_TOLERANCE_IN_PIXELS);
    expect(label.x - icon.x - icon.width).toBeLessThanOrEqual(LABEL_GAP_LIMIT_IN_PIXELS);
  }
});

test('the floating buttons sink under a press and spring back @mouse', async ({ page }) => {
  await showTopButton(page);
  for (const button of [floatingChat(page), topButton(page)]) {
    await button.hover();
    await settle(button);
    await page.mouse.down();
    await expect(button).toHaveCSS('scale', PRESSED_SCALE);
    await page.mouse.up();
    await expect(button).toHaveCSS('animation-name', RELEASE_ANIMATION);
    await expect(button).toHaveCSS('scale', 'none');
  }
});

test('a quick tap on the top button shows its press @touch', async ({ page }) => {
  await showTopButton(page);
  const top = topButton(page);
  await top.tap();
  await expect(top).toHaveAttribute('data-pressed');
  await expect(top).toHaveCSS('animation-name', RELEASE_ANIMATION);
});

function floatingChat(page: Page): Locator {
  return page.locator('[data-kind="whatsapp"][data-layout="floating"]');
}

async function floatingBoxes(page: Page): Promise<NamedBox[]> {
  const boxes: NamedBox[] = [];
  const floating = floatingChat(page).or(topButton(page));
  for (const locator of await floating.filter({ visible: true }).all()) {
    boxes.push({ box: await boxOf(locator), name: String(locator) });
  }
  return boxes;
}

function isReachable(label: Locator): Promise<boolean> {
  return label.evaluate((element, half) => {
    const { height, left, top, width } = element.getBoundingClientRect();
    const reached = document.elementFromPoint(left + width * half, top + height * half);
    return reached?.closest('[data-layout="floating"]') != null;
  }, HALF);
}

function topButton(page: Page): Locator {
  return page.getByRole('button', { name: copy.text.backToTopAriaLabel });
}

async function showTopButton(page: Page): Promise<void> {
  await page
    .getByRole('heading', { name: copy.text.feedbacksSectionHeading })
    .scrollIntoViewIfNeeded();
  await expect(page.getByRole('button', { name: copy.text.backToTopAriaLabel })).toBeVisible();
}

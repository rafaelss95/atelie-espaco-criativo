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
import { saveKit, sideCartButton } from '#tests/browser/helpers/cart';
import { settle } from '#tests/browser/helpers/motion';
import { isPhone } from '#tests/browser/helpers/viewports';

const CENTER_TOLERANCE_IN_PIXELS = 4;
const HALF = 0.5;
const LOW_AREA_RATIO = 0.5;
const TARGET_SIZE_IN_PIXELS = 44;

test.beforeEach(async ({ page }) => {
  await page.route('https://wa.me/**', (route) => route.fulfill({ body: '' }));
  await saveKit(page);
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

test('the side button stays centered on the right edge @no-tablet', async ({
  page,
}, information) => {
  const button = sideCartButton(page);
  if (isPhone(information)) {
    await expect(button).toBeHidden();
    return;
  }
  const box = await boxOf(button);
  const screen = await screenOf(page);
  const header = await boxOf(page.getByRole('banner'));
  const drift = centerOf(box).top - screen.height * LOW_AREA_RATIO;
  expect(Math.abs(drift)).toBeLessThanOrEqual(CENTER_TOLERANCE_IN_PIXELS + centerOf(header).top);
  expect(box.x + box.width).toBe(screen.width);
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

for (const name of [copy.text.orderOnWhatsAppLabel, copy.text.backToTopAriaLabel]) {
  test(`"${name}" opens without moving its icon or its box @mouse`, async ({ page }) => {
    await showTopButton(page);
    const button = page
      .locator('[data-layout="floating"]')
      .and(page.getByLabel(name).or(page.getByRole('link', { name })));
    const icon = button.locator('svg');
    const before = [await boxOf(button), await boxOf(icon)];
    await button.hover();
    expect([await boxOf(button), await boxOf(icon)]).toEqual(before);
    await settle(button);
    expect([await boxOf(button), await boxOf(icon)]).toEqual(before);
  });
}

function floatingChat(page: Page): Locator {
  return page.locator('[data-kind="whatsapp"][data-layout="floating"]');
}

async function floatingBoxes(page: Page): Promise<NamedBox[]> {
  const boxes: NamedBox[] = [];
  const floating = floatingChat(page)
    .or(page.getByRole('button', { name: copy.text.backToTopAriaLabel }))
    .or(sideCartButton(page));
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

async function showTopButton(page: Page): Promise<void> {
  await page.getByRole('heading', { name: copy.text.faqSectionHeading }).scrollIntoViewIfNeeded();
  await expect(page.getByRole('button', { name: copy.text.backToTopAriaLabel })).toBeVisible();
}

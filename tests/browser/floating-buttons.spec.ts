import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import {
  boxOf,
  screenOf,
  cursorAt,
  centerOf,
  expectInsideScreen,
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
  await page.goto('/');
});

test('the top button stays low and large enough to tap @safari', async ({ page }) => {
  await showTopButton(page);
  const box = await boxOf(topButton(page));
  const { height } = await screenOf(page);
  expect(box.width).toBeGreaterThanOrEqual(TARGET_SIZE_IN_PIXELS);
  expect(box.height).toBeGreaterThanOrEqual(TARGET_SIZE_IN_PIXELS);
  expect(centerOf(box).top).toBeGreaterThanOrEqual(
    height * LOW_AREA_RATIO - CENTER_TOLERANCE_IN_PIXELS,
  );
  expect(await cursorAt(page, centerOf(box))).toBe('pointer');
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

test('the open top button has the same room on both sides @mouse', async ({ page }) => {
  await showTopButton(page);
  const top = topButton(page);
  await top.hover();
  await settle(top);
  const pill = await boxOf(top.locator('[data-part="floating-pill"]'));
  const icon = await boxOf(top.locator('svg path').first());
  const label = await boxOf(top.locator('[data-part="floating-label"]'));
  const start = icon.x - pill.x;
  const end = pill.x + pill.width - label.x - label.width;
  expect(Math.abs(start - end)).toBeLessThanOrEqual(SPACING_TOLERANCE_IN_PIXELS);
  expect(label.x - icon.x - icon.width).toBeLessThanOrEqual(LABEL_GAP_LIMIT_IN_PIXELS);
});

test('the top button sinks under a press and springs back @mouse', async ({ page }) => {
  await showTopButton(page);
  const top = topButton(page);
  await top.hover();
  await settle(top);
  await page.mouse.down();
  await expect(top).toHaveCSS('scale', PRESSED_SCALE);
  await page.mouse.up();
  await expect(top).toHaveCSS('animation-name', RELEASE_ANIMATION);
  await expect(top).toHaveCSS('scale', 'none');
});

test('a quick tap on the top button shows its press @touch', async ({ page }) => {
  await showTopButton(page);
  const top = topButton(page);
  await top.tap();
  await expect(top).toHaveAttribute('data-pressed');
  await expect(top).toHaveCSS('animation-name', RELEASE_ANIMATION);
});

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

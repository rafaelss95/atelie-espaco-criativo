import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, screenOf } from '#tests/browser/helpers/boxes';
import { settle, settlePage } from '#tests/browser/helpers/motion';
import { mainNavigation, menuButton } from '#tests/browser/helpers/navigation';
import { HOME_BAR_IN_PIXELS, keepEdgesFree } from '#tests/browser/helpers/screen-edges';
import { scrollToEnd } from '#tests/browser/helpers/scroll';
import { phoneViewport } from '#tests/browser/helpers/viewports';

const KIT_PATH = '/etiquetas/kit-basico';
const NOTCH_IN_PIXELS = 59;
const sidewaysViewport = { height: 393, width: 852 };

test('the page reaches every edge of the screen of a phone @safari', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
    'content',
    /viewport-fit=cover/u,
  );
});

test('the order covers the foot of an iPhone with its text above the home bar @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(phoneViewport);
  await keepEdgesFree(page, { bottom: HOME_BAR_IN_PIXELS });
  await page.goto(KIT_PATH);
  const bar = page.locator('[data-part="order-bar"]');
  await expect(bar).toBeInViewport({ ratio: 1 });
  const { height } = await screenOf(page);
  const box = await boxOf(bar);
  expect(box.y + box.height).toBe(height);
  await expectAboveHomeBar(bar.locator('[data-part="chosen-total"]'));
});

test('the button to the top stays above the home bar of an iPhone @no-tablet', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await keepEdgesFree(page, { bottom: HOME_BAR_IN_PIXELS });
  await page.goto('/');
  await page
    .getByRole('heading', { name: copy.text.feedbacksSectionHeading })
    .scrollIntoViewIfNeeded();
  const button = page.getByRole('button', { name: copy.text.backToTopAriaLabel });
  await expect(button).toBeVisible();
  await expectAboveHomeBar(button);
});

test('the texts of the footer stay above the home bar of an iPhone @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(phoneViewport);
  await keepEdgesFree(page, { bottom: HOME_BAR_IN_PIXELS });
  await page.goto('/');
  await scrollToEnd(page);
  await expectAboveHomeBar(page.locator('[data-part="footer-legal"]'));
});

test('the note of an enlarged picture stays above the home bar of an iPhone @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(phoneViewport);
  await keepEdgesFree(page, { bottom: HOME_BAR_IN_PIXELS });
  await page.goto(KIT_PATH);
  await page.getByRole('button', { description: copy.text.enlargePictureLabel }).click();
  await settlePage(page);
  const overlay = page.getByRole('dialog');
  await expectAboveHomeBar(overlay.getByText(copy.text.illustrativePictureLabel));
});

test('an iPhone on its side keeps the notch away from the page @no-tablet', async ({ page }) => {
  await page.setViewportSize(sidewaysViewport);
  await keepEdgesFree(page, { left: NOTCH_IN_PIXELS, right: NOTCH_IN_PIXELS });
  await page.goto(KIT_PATH);
  await expectClearOfNotch(page.getByRole('banner').locator('[data-part="brand-logo"]'));
  await expectClearOfNotch(
    page.getByRole('banner').getByRole('link', { name: copy.text.whatsappWord }),
  );
  await expectClearOfNotch(page.locator('[data-part="label-contents"]'));
  await menuButton(page).click();
  await settle(mainNavigation(page));
  await expectClearOfNotch(mainNavigation(page));
});

async function expectAboveHomeBar(locator: Locator): Promise<void> {
  const box = await boxOf(locator);
  const { height } = await screenOf(locator.page());
  expect(box.y + box.height).toBeLessThanOrEqual(height - HOME_BAR_IN_PIXELS);
}

async function expectClearOfNotch(locator: Locator): Promise<void> {
  const box = await boxOf(locator);
  const { width } = await screenOf(locator.page());
  expect(box.x).toBeGreaterThanOrEqual(NOTCH_IN_PIXELS);
  expect(box.x + box.width).toBeLessThanOrEqual(width - NOTCH_IN_PIXELS);
}

import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import type { Box } from '#tests/browser/helpers/boxes';
import { copy } from '#source/copy';
import {
  boxOf,
  expectAsWideAsPage,
  expectInsideScreen,
  overlaps,
} from '#tests/browser/helpers/boxes';
import { enlargeText } from '#tests/browser/helpers/letters';
import { settle } from '#tests/browser/helpers/motion';
import { scrollToEnd } from '#tests/browser/helpers/scroll';
import {
  desktopViewport,
  largeDesktopViewport,
  largePhoneViewport,
  narrowPhoneViewport,
  phoneViewport,
  sizeName,
} from '#tests/browser/helpers/viewports';

const EDGE_TOLERANCE_IN_PIXELS = 2;
const FLOATING_GAP_IN_PIXELS = 1;
const HALF = 0.5;
const KIT_PATH = '/catalogo/kit-basico';
const SIDE_GAP_IN_PIXELS = 12;
const SMALL_STEP_IN_PIXELS = 8;
const STACKED_LIMIT_IN_PIXELS = 424;
const STICKER_PATH = '/catalogo/adesivo-de-vinil';
const TEXT_TOLERANCE_IN_PIXELS = 1;
const shortScreen = { height: 600, width: desktopViewport.width };
const tallScreen = { height: 1400, width: desktopViewport.width };
const footerTexts = [
  '[data-part="footer-delivery"]',
  '[data-part="footer-legal"]',
  '[data-part="footer-tagline"]',
];

for (const size of [narrowPhoneViewport, phoneViewport, largePhoneViewport, desktopViewport]) {
  test(`the footer shows its texts in full at ${sizeName(size)} @no-tablet`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    await scrollToEnd(page);
    const footer = page.getByRole('contentinfo');
    const box = await boxOf(footer);
    expect(box.x).toBe(0);
    expect(box.width).toBe(size.width);
    expect(Math.abs(box.y + box.height - size.height)).toBeLessThanOrEqual(
      EDGE_TOLERANCE_IN_PIXELS,
    );
    for (const text of footerTexts) {
      const line = footer.locator(text);
      await expect(line).toBeVisible();
      await expectInsideScreen(line);
      const hiddenWidth = await line.evaluate(
        (element) => element.scrollWidth - element.clientWidth,
      );
      expect(hiddenWidth, text).toBeLessThanOrEqual(TEXT_TOLERANCE_IN_PIXELS);
    }
    await expect(footer).toContainText(copy.text.shopTagline);
    await expect(footer).toContainText(copy.text.deliveryArea);
  });
}

for (const width of [phoneViewport.width, STACKED_LIMIT_IN_PIXELS]) {
  test(`the footer stacks its texts at ${String(width)} pixels @no-tablet`, async ({ page }) => {
    await page.setViewportSize({ height: phoneViewport.height, width });
    expectStacked(await openFooter(page));
  });
}

for (const width of [STACKED_LIMIT_IN_PIXELS + 1, largePhoneViewport.width]) {
  test(`the footer sets the copyright beside the delivery at ${String(width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize({ height: phoneViewport.height, width });
    const { delivery, legal, tagline } = await openFooter(page);
    expect(delivery.y).toBeGreaterThanOrEqual(tagline.y + tagline.height);
    expect(legal.x).toBeGreaterThanOrEqual(delivery.x + delivery.width + SIDE_GAP_IN_PIXELS);
    expect(Math.abs(legal.y - delivery.y)).toBeLessThanOrEqual(TEXT_TOLERANCE_IN_PIXELS);
  });
}

test('the footer stacks its texts when a wide phone enlarges the letters @no-tablet @touch', async ({
  page,
}) => {
  await page.setViewportSize(largePhoneViewport);
  await openFooter(page);
  await enlargeText(page);
  await expect(async () => {
    expectStacked(await footerBoxes(page));
  }).toPass();
});

test('the footer sets the copyright on the right of a wide screen @no-tablet', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  const { delivery, legal, tagline } = await openFooter(page);
  expect(delivery.x).toBe(tagline.x);
  expect(legal.x).toBeGreaterThan(delivery.x + delivery.width);
});

test('the logo shows only in the header', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-part="brand-logo"]')).toHaveCount(1);
  await expect(page.getByRole('banner').locator('[data-part="brand-logo"]')).toBeVisible();
});

for (const size of [phoneViewport, largePhoneViewport, largeDesktopViewport]) {
  test(`the footer starts and ends with the page at ${sizeName(size)} @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    await scrollToEnd(page);
    const footer = page.getByRole('contentinfo');
    await expectAsWideAsPage(
      footer.locator('[data-part="footer-tagline"]'),
      footer.locator('[data-part="footer-legal"]'),
    );
  });
}

for (const size of [narrowPhoneViewport, phoneViewport, largePhoneViewport, desktopViewport]) {
  test(`the hidden footer leaves no line at the bottom at ${sizeName(size)} @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    const footer = page.locator('[data-part="footer"]');
    await settle(footer);
    const box = await boxOf(footer);
    expect(box.y).toBeGreaterThan(size.height);
  });
}

test('the top button stays above the footer at the end of the page', async ({ page }) => {
  await page.goto('/');
  await scrollToEnd(page);
  const footer = await boxOf(page.getByRole('contentinfo'));
  const top = await boxOf(page.locator('[data-part="to-top"]'));
  expect(footer.y - top.y - top.height).toBeGreaterThanOrEqual(FLOATING_GAP_IN_PIXELS);
});

for (const path of ['/', STICKER_PATH]) {
  test(`the end of ${path} stays still when the shopper keeps pushing`, async ({ page }) => {
    const { width } = page.viewportSize() ?? shortScreen;
    await page.setViewportSize({ height: shortScreen.height, width });
    await page.goto(path);
    expect(await roomToScroll(page)).toBeGreaterThan(EDGE_TOLERANCE_IN_PIXELS);
    await scrollToEnd(page);
    const main = page.getByRole('main');
    const content = main.locator('> section').last();
    const { y: top } = await boxOf(content);
    await main.press('End');
    await expect.poll(() => roomToScroll(page)).toBeLessThanOrEqual(EDGE_TOLERANCE_IN_PIXELS);
    const { y: pushedTop } = await boxOf(content);
    expect(Math.abs(pushedTop - top)).toBeLessThanOrEqual(EDGE_TOLERANCE_IN_PIXELS);
  });
}

test('the page does not bounce past its ends @safari', async ({ page }) => {
  await page.goto(KIT_PATH);
  for (const scroller of [page.locator('html'), page.getByRole('main')]) {
    await expect(scroller).toHaveCSS('overscroll-behavior-y', 'none');
  }
});

test('the footer stays when the page steps back a little from its end @mouse', async ({ page }) => {
  await page.setViewportSize(shortScreen);
  await page.goto(KIT_PATH);
  await scrollToEnd(page);
  await page.getByRole('main').hover();
  await page.mouse.wheel(0, -SMALL_STEP_IN_PIXELS);
  await expect
    .poll(() => roomToScroll(page))
    .toBeGreaterThanOrEqual(SMALL_STEP_IN_PIXELS - EDGE_TOLERANCE_IN_PIXELS);
  await expect(page.getByRole('contentinfo')).toHaveAttribute('data-in');
});

test('the footer comes after the order button on a page taller than the screen @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(shortScreen);
  await page.goto(KIT_PATH);
  await expect(page.locator('[data-part="label-order-link"]')).not.toBeInViewport({ ratio: 1 });
  await scrollToEnd(page);
  await expectOrderInSight(page);
});

test('a page that fits only without the footer opens with its order button in sight @no-tablet', async ({
  page,
}) => {
  await openWithoutRoomForFooter(page);
  await expectOrderInSight(page);
});

test('the footer comes after the order button on a page that fits only without it @no-tablet', async ({
  page,
}) => {
  await openWithoutRoomForFooter(page);
  await scrollToEnd(page);
  const footer = await boxOf(page.getByRole('contentinfo'));
  const order = await boxOf(page.locator('[data-part="label-order-link"]'));
  expect(footer.y).toBeGreaterThanOrEqual(order.y + order.height);
});

test('the footer leaves when a page that fits only without it goes back to its top @no-tablet', async ({
  page,
}) => {
  await openWithoutRoomForFooter(page);
  const detail = page.locator('[data-part="label-detail"]');
  const { y: top } = await boxOf(detail);
  await scrollToEnd(page);
  await page.getByRole('main').press('Home');
  await expect
    .poll(async () => {
      const { y: position } = await boxOf(detail);
      return position;
    })
    .toBe(top);
  await expectOrderInSight(page);
});

async function expectOrderInSight(page: Page): Promise<void> {
  const footer = page.getByRole('contentinfo');
  const order = page.locator('[data-part="label-order-link"]');
  await settle(footer);
  await expect(order).toBeInViewport({ ratio: 1 });
  expect(overlaps(await boxOf(order), await boxOf(footer))).toBe(false);
}

function expectStacked({ delivery, legal, tagline }: FooterBoxes): void {
  expect(delivery.y).toBeGreaterThanOrEqual(tagline.y + tagline.height);
  expect(legal.y).toBeGreaterThanOrEqual(delivery.y + delivery.height);
  expect(legal.x).toBe(tagline.x);
}

async function footerBoxes(page: Page): Promise<FooterBoxes> {
  const footer = page.getByRole('contentinfo');
  return {
    delivery: await boxOf(footer.locator('[data-part="footer-delivery"]')),
    legal: await boxOf(footer.locator('[data-part="footer-legal"]')),
    tagline: await boxOf(footer.locator('[data-part="footer-tagline"]')),
  };
}

async function openFooter(page: Page): Promise<FooterBoxes> {
  await page.goto('/');
  await scrollToEnd(page);
  return footerBoxes(page);
}

async function openWithoutRoomForFooter(page: Page): Promise<void> {
  await page.setViewportSize(tallScreen);
  await page.goto(KIT_PATH);
  const detail = await boxOf(page.locator('[data-part="label-detail"]'));
  const footer = await boxOf(page.getByRole('contentinfo'));
  const height = Math.round(detail.y + detail.height + footer.height * HALF);
  await page.setViewportSize({ height, width: tallScreen.width });
  await page.reload();
  await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
}

function roomToScroll(page: Page): Promise<number> {
  return page
    .getByRole('main')
    .evaluate(
      (element) =>
        element.scrollHeight - element.getBoundingClientRect().height - element.scrollTop,
    );
}

type FooterBoxes = { delivery: Box; legal: Box; tagline: Box };

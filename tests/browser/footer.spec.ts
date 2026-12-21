import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import type { Box } from '#tests/browser/helpers/boxes';
import { copy } from '#source/copy';
import { boxesOf, boxOf, expectInsideScreen, overlaps } from '#tests/browser/helpers/boxes';
import { scrollToEnd } from '#tests/browser/helpers/scroll';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  sizeName,
} from '#tests/browser/helpers/viewports';

const EDGE_TOLERANCE_IN_PIXELS = 2;
const FLOATING_GAP_IN_PIXELS = 1;
const TEXT_TOLERANCE_IN_PIXELS = 1;
const footerTexts = [
  '[data-part="brand-name"]',
  '[data-part="footer-legal"]',
  '[data-part="footer-tagline"]',
];

for (const size of [narrowPhoneViewport, phoneViewport, desktopViewport]) {
  test(`the footer shows its texts in full at ${sizeName(size)}`, async ({ page }) => {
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
    await expect(footer).toContainText(copy.text.memorablePartiesTagline);
    await expect(footer).toContainText(copy.text.shippingNationwideSuffix.trim());
  });
}

test('the footer stacks its message on a phone and sets it on the right of a wide screen', async ({
  page,
}) => {
  await page.setViewportSize(phoneViewport);
  await page.goto('/');
  await scrollToEnd(page);
  const phone = await footerBoxes(page);
  expect(phone.message.y).toBeGreaterThanOrEqual(phone.handle.y + phone.handle.height);
  await page.setViewportSize(desktopViewport);
  await scrollToEnd(page);
  const wide = await footerBoxes(page);
  expect(wide.message.x).toBeGreaterThan(wide.handle.x + wide.handle.width);
  expect(wide.message.y).toBeLessThan(wide.handle.y);
});

test('the only Instagram link of the footer is the handle', async ({ page }) => {
  await page.goto('/');
  await scrollToEnd(page);
  const link = page.getByRole('contentinfo').getByRole('link', { name: copy.text.instagramLabel });
  await expect(link).toHaveCount(1);
  await expect(link).toHaveText(copy.text.instagramHandle);
  await expect(link).not.toHaveAttribute('data-tooltip');
});

for (const path of ['/', '/catalogo', '/produtos/cofrinho']) {
  test(`the floating buttons stay above the footer at the end of ${path}`, async ({ page }) => {
    await page.goto(path);
    await scrollToEnd(page);
    const footer = await boxOf(page.getByRole('contentinfo'));
    const floats = await boxesOf(
      page.locator('[data-layout="floating"], [data-part="to-top"], [data-part="cart-edge"]'),
    );
    expect(floats.length).toBeGreaterThan(0);
    for (const float of floats) {
      expect(overlaps(float, footer)).toBe(false);
      expect(footer.y - float.y - float.height).toBeGreaterThanOrEqual(FLOATING_GAP_IN_PIXELS);
    }
  });
}

async function footerBoxes(page: Page): Promise<FooterBoxes> {
  const footer = page.getByRole('contentinfo');
  return {
    handle: await boxOf(footer.getByText(copy.text.instagramHandle)),
    message: await boxOf(footer.locator('[data-part="footer-tagline"]')),
  };
}

type FooterBoxes = { handle: Box; message: Box };

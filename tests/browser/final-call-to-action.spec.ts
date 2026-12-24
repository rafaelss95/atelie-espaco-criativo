import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import type { Box } from '#tests/browser/helpers/boxes';
import { copy } from '#source/copy';
import { whatsappSiteOrderHref } from '#source/whatsapp-href';
import { boxesOf, boxOf, centerOf, overlaps } from '#tests/browser/helpers/boxes';
import { scrollToEnd } from '#tests/browser/helpers/scroll';
import {
  desktopViewport,
  phoneViewport,
  sizeName,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const shortPhoneViewport = { height: 640, width: 320 };

test('the home page ends with a call to order on WhatsApp @safari', async ({ page }) => {
  await page.goto('/');
  const ending = page.getByRole('main').locator('> section').last();
  await expect(ending.getByRole('heading')).toHaveText(copy.text.finalCallToActionHeading);
  await expect(orderButton(ending)).toHaveAttribute('href', whatsappSiteOrderHref());
});

for (const size of [shortPhoneViewport, phoneViewport, tabletViewport, desktopViewport]) {
  test(`the end of the page shows the title and the button of the call at ${sizeName(
    size,
  )} @no-tablet`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    await scrollToEnd(page);
    const call = callOf(page);
    const button = orderButton(call);
    await expect(call.getByRole('heading')).toBeInViewport({ ratio: 1 });
    await expect(button).toBeInViewport({ ratio: 1 });
    const covers = page.locator('[data-layout="floating"], [data-part="footer"]');
    for (const cover of await boxesOf(covers)) {
      expect(overlaps(await boxOf(button), cover)).toBe(false);
    }
  });
}

test('the label of the call stands above its words on a phone @no-tablet', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto('/');
  const { heading, label } = await callBoxes(page);
  expect(label.y + label.height).toBeLessThanOrEqual(heading.y);
});

test('the label of the call stands on the right of its words on a wide screen @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  await page.goto('/');
  const { heading, label } = await callBoxes(page);
  expect(label.x).toBeGreaterThanOrEqual(heading.x + heading.width);
  expect(centerOf(heading).top).toBeGreaterThan(label.y);
  expect(centerOf(heading).top).toBeLessThan(label.y + label.height);
});

test('the pencil of the call rests with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const call = callOf(page);
  await call.scrollIntoViewIfNeeded();
  expect(await call.evaluate(motionCount)).toBe(0);
});

async function callBoxes(page: Page): Promise<CallBoxes> {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const call = callOf(page);
  return {
    heading: await boxOf(call.getByRole('heading')),
    label: await boxOf(call.locator('[data-part="process-label"]')),
  };
}

function callOf(page: Page): Locator {
  return page.getByRole('region', { name: copy.text.finalCallToActionHeading });
}

function motionCount(element: Element): number {
  return element.getAnimations({ subtree: true }).length;
}

function orderButton(call: Locator): Locator {
  return call.getByRole('link', { name: copy.text.orderOnWhatsAppLabel });
}

type CallBoxes = { heading: Box; label: Box };

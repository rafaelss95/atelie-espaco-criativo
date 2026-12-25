import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import type { Box } from '#tests/browser/helpers/boxes';
import { copy } from '#source/copy';
import { whatsappSiteOrderHref } from '#source/whatsapp-href';
import { boxesOf, boxOf, overlaps } from '#tests/browser/helpers/boxes';
import { scrollToEnd } from '#tests/browser/helpers/scroll';
import {
  desktopViewport,
  largePhoneViewport,
  phoneViewport,
  sidewaysPhoneViewport,
  sizeName,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const LABEL_SHARE_LIMIT = 0.45;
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
    const covers = page.locator('[data-part="footer"], [data-part="to-top"]');
    for (const cover of await boxesOf(covers)) {
      expect(overlaps(await boxOf(button), cover)).toBe(false);
    }
  });
}

for (const size of [shortPhoneViewport, phoneViewport, sidewaysPhoneViewport]) {
  test(`the order button is the foot of the card of the call at ${sizeName(
    size,
  )} @no-tablet`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    const { button, card } = await callBoxes(page);
    const roomAfter = card.x + card.width - button.x - button.width;
    const roomBelow = card.y + card.height - button.y - button.height;
    for (const room of [button.x - card.x, roomAfter, roomBelow]) {
      expect(room).toBeCloseTo(0, 0);
    }
  });
}

for (const size of [tabletViewport, desktopViewport]) {
  test(`the order button is the foot of the label of the call at ${sizeName(
    size,
  )} @no-tablet`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    const { button, label } = await callBoxes(page);
    expect(button.x).toBeCloseTo(label.x, 0);
    expect(button.width).toBeCloseTo(label.width, 0);
    expect(button.y).toBeCloseTo(label.y + label.height, 0);
  });

  test(`the label of the call stands on the right of its words at ${sizeName(
    size,
  )} @no-tablet`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    const { button, heading, label, words } = await callBoxes(page);
    expect(words.x).toBeCloseTo(heading.x, 0);
    expect(words.x + words.width).toBeLessThanOrEqual(label.x);
    expect(heading.y).toBeGreaterThan(label.y);
    expect(words.y + words.height).toBeLessThan(button.y + button.height);
  });
}

for (const size of [shortPhoneViewport, phoneViewport]) {
  test(`the label of the call stands between its title and its words at ${sizeName(
    size,
  )} @no-tablet`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    const { heading, label, words } = await callBoxes(page);
    expect(heading.y + heading.height).toBeLessThanOrEqual(label.y);
    expect(label.y + label.height).toBeLessThanOrEqual(words.y);
  });
}

for (const size of [shortPhoneViewport, phoneViewport, largePhoneViewport]) {
  test(`the label of the call is wide and low in its card at ${sizeName(size)} @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    const { card, label, words } = await callBoxes(page);
    expect(label.width).toBeGreaterThanOrEqual(words.width);
    expect(label.height).toBeLessThan(card.height * LABEL_SHARE_LIMIT);
  });
}

async function callBoxes(page: Page): Promise<CallBoxes> {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const call = callOf(page);
  return {
    button: await boxOf(orderButton(call)),
    card: await boxOf(call.getByRole('article')),
    heading: await boxOf(call.getByRole('heading')),
    label: await boxOf(call.locator('[data-part="blank-label"]')),
    words: await boxOf(call.getByRole('paragraph').last()),
  };
}

function callOf(page: Page): Locator {
  return page.getByRole('region', { name: copy.text.finalCallToActionHeading });
}

function orderButton(call: Locator): Locator {
  return call.getByRole('link', { name: copy.text.orderLabel });
}

type CallBoxes = { button: Box; card: Box; heading: Box; label: Box; words: Box };

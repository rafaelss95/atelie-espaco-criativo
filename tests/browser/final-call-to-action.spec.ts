import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import type { Box } from '#tests/browser/helpers/boxes';
import { copy } from '#source/copy';
import { whatsappSiteOrderHref } from '#source/whatsapp-href';
import { boxesOf, boxOf, centerOf, overlaps } from '#tests/browser/helpers/boxes';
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
const PENCIL_SHARE_LIMIT = 0.4;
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
  test(`the order button of the call stays below its words at ${sizeName(
    size,
  )} @no-tablet`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    const { button, heading, label } = await callBoxes(page);
    expect(button.x).toBeCloseTo(heading.x, 0);
    expect(button.x).toBeGreaterThan(label.x + label.width);
    expect(button.y).toBeGreaterThan(heading.y + heading.height);
  });
}

test('the label of the call stands above its words on a phone @no-tablet', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto('/');
  const { heading, label } = await callBoxes(page);
  expect(label.y + label.height).toBeLessThanOrEqual(heading.y);
});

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

test('the label of the call stands on the left of its words on a wide screen @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  await page.goto('/');
  const { heading, label } = await callBoxes(page);
  expect(label.x + label.width).toBeLessThanOrEqual(heading.x);
  expect(centerOf(heading).top).toBeGreaterThan(label.y);
  expect(centerOf(heading).top).toBeLessThan(label.y + label.height);
});

for (const size of [shortPhoneViewport, phoneViewport, tabletViewport, desktopViewport]) {
  test(`the capybara of the call writes on the line of the name at ${sizeName(
    size,
  )} @no-tablet`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    const label = callOf(page).locator('[data-part="blank-label"]');
    const pencilShare = await label.evaluate(pencilShareOf);
    expect(pencilShare).toBeGreaterThan(0);
    expect(pencilShare).toBeLessThan(PENCIL_SHARE_LIMIT);
  });
}

test('the capybara of the call rests with reduced motion', async ({ page }) => {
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

function motionCount(element: Element): number {
  return element.getAnimations({ subtree: true }).length;
}

function orderButton(call: Locator): Locator {
  return call.getByRole('link', { name: copy.text.orderLabel });
}

function pencilShareOf(label: Element): number {
  const capybara = label.querySelector('[data-part="blank-label-capybara"]');
  const name = label.querySelector('[data-part="blank-label-field"]');
  if (
    capybara instanceof HTMLElement &&
    name instanceof HTMLElement &&
    name.offsetParent instanceof HTMLElement
  ) {
    const { clientTop, offsetTop } = name.offsetParent;
    const nameFoot = offsetTop + clientTop + name.offsetTop + name.offsetHeight;
    return (nameFoot - capybara.offsetTop - capybara.offsetHeight) / name.offsetHeight;
  }
  return Infinity;
}

type CallBoxes = { button: Box; card: Box; heading: Box; label: Box; words: Box };

import type { Locator, Page, ViewportSize } from '@playwright/test';
import { expect, test } from '@playwright/test';
import type { Box } from '#tests/browser/helpers/boxes';
import { copy } from '#source/copy';
import { boxesOf, boxOf, centerOf, overlappingPairs, overlaps } from '#tests/browser/helpers/boxes';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const EDGE_IN_PIXELS = 1;
const HIDDEN = '0';
const LABEL_COUNT = 2;
const MIDDLE_IN_PIXELS = 2;
const POLL_TIME = 50;
const ROW_IN_PIXELS = 2;
const SHOWN = '1';
const SIDE_IN_PIXELS = 4;
const TEXT_COUNT = 2;

test('the boy waits for the question of the girl and then answers @safari @no-tablet', async ({
  page,
}) => {
  await openTalk(page);
  const question = page.getByText(copy.text.labelExtraGirlWords);
  const answer = page.getByText(copy.text.labelExtraBoyWords);
  await expect(question).toHaveCSS('opacity', SHOWN);
  await expect(answer).toHaveCSS('opacity', HIDDEN);
  await expect(answer).toHaveCSS('opacity', SHOWN);
  await expect(question).toHaveCSS('opacity', SHOWN);
});

test('the talk starts over each time the visitor comes back to it @safari @no-tablet', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openTalk(page);
  const question = page.getByText(copy.text.labelExtraGirlWords);
  const answer = page.getByText(copy.text.labelExtraBoyWords);
  await expect(answer).toHaveCSS('opacity', SHOWN);
  await page.locator('[data-part="hero-stage"]').scrollIntoViewIfNeeded();
  await expect(question).toHaveCSS('opacity', HIDDEN);
  await expect(answer).toHaveCSS('opacity', HIDDEN);
  await callOf(page).scrollIntoViewIfNeeded();
  await expect(question).toHaveCSS('opacity', SHOWN);
  await expect(answer).toHaveCSS('opacity', HIDDEN);
  await expect(answer).toHaveCSS('opacity', SHOWN);
});

test('the talk goes on while a part of its card is on the screen @no-tablet', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openTalk(page);
  const answer = page.getByText(copy.text.labelExtraBoyWords);
  await expect(answer).toHaveCSS('opacity', SHOWN);
  const words = await boxOf(answer);
  await callOf(page).hover();
  await page.mouse.wheel(0, words.y + words.height);
  await expect(answer).not.toBeInViewport();
  await expect(callOf(page)).toBeInViewport();
  await expect(callOf(page)).not.toHaveAttribute('data-resting');
  await expect(answer).toHaveAttribute('data-said', '');
});

test('each child moves the lips to talk @no-tablet', async ({ page }) => {
  await openTalk(page);
  for (const name of ['girl', 'boy']) {
    const lips = callOf(page).locator(
      `[data-part="school-child"][data-child="${name}"] [data-pose="shout"]`,
    );
    await expect
      .poll(() => lips.evaluate((element) => element.getAnimations().length), {
        intervals: [POLL_TIME],
      })
      .toBeGreaterThan(0);
  }
});

test('the whole talk shows at once for a person who asks for less motion @no-tablet', async ({
  page,
}) => {
  await openTalk(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const balloon of await balloonsOf(page).all()) {
    await expect(balloon).toHaveCSS('opacity', SHOWN);
  }
  expect(
    await callOf(page).evaluate((element) => element.getAnimations({ subtree: true }).length),
  ).toBe(0);
});

for (const viewport of [desktopViewport, tabletViewport, phoneViewport, narrowPhoneViewport]) {
  test(`the children talk side by side and off the words at ${String(
    viewport.width,
  )} pixels @no-tablet`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize(viewport);
    await openTalk(page);
    const call = await boxOf(callOf(page));
    const balloons = await boxesOf(balloonsOf(page));
    const labels = await boxesOf(labelsOf(page));
    const [girlLabel, boyLabel] = labels;
    expect(boyLabel?.x).toBeGreaterThan(girlLabel?.x ?? Infinity);
    expect(Math.abs((boyLabel?.y ?? Infinity) - (girlLabel?.y ?? 0))).toBeLessThan(ROW_IN_PIXELS);
    const words = await boxOf(callOf(page).getByText(copy.text.labelExtraIntro));
    const parts = [balloons, labels, words]
      .flat()
      .map((box, index) => ({ box, name: String(index) }));
    expect(overlappingPairs(parts)).toStrictEqual([]);
    for (const { box } of parts) {
      expect(box.x).toBeGreaterThanOrEqual(call.x - EDGE_IN_PIXELS);
      expect(box.x + box.width).toBeLessThanOrEqual(call.x + call.width + EDGE_IN_PIXELS);
    }
    for (const eyes of await boxesOf(callOf(page).locator('[data-eye]'))) {
      expect(balloons.some((balloon) => overlaps(balloon, eyes))).toBe(false);
    }
  });
}

for (const viewport of [phoneViewport, narrowPhoneViewport]) {
  test(`the labels and the words of the talk sit in the middle of the card at ${String(
    viewport.width,
  )} pixels @no-tablet`, async ({ page }) => {
    const { call, girlLabel, lastEdge, words } = await openCard(page, viewport);
    const left = girlLabel.x - call.x;
    expect(left).toBeGreaterThan(SIDE_IN_PIXELS);
    expect(Math.abs(left - (call.x + call.width - lastEdge))).toBeLessThan(MIDDLE_IN_PIXELS);
    for (const text of words) {
      expect(Math.abs(centerOf(text).left - centerOf(call).left)).toBeLessThan(MIDDLE_IN_PIXELS);
    }
  });
}

for (const viewport of [desktopViewport, tabletViewport]) {
  test(`the labels of the talk stay together on the left and the words fill the middle of the rest at ${String(
    viewport.width,
  )} pixels @no-tablet`, async ({ page }) => {
    const { call, girlLabel, lastEdge, words } = await openCard(page, viewport);
    expect(girlLabel.x - call.x).toBeGreaterThan(SIDE_IN_PIXELS);
    expect(centerOf(girlLabel).left).toBeLessThan(centerOf(call).left);
    for (const text of words) {
      const before = text.x - lastEdge;
      const after = call.x + call.width - text.x - text.width;
      expect(before).toBeGreaterThan(SIDE_IN_PIXELS);
      expect(Math.abs(before - after)).toBeLessThan(MIDDLE_IN_PIXELS);
    }
  });
}

function balloonsOf(page: Page): Locator {
  return callOf(page).locator('[data-part="label-balloon"]');
}

function callOf(page: Page): Locator {
  return page.locator('[data-part="label-extra-call"]');
}

function labelsOf(page: Page): Locator {
  return callOf(page).locator('[data-part="label-with-student"]');
}

async function openCard(page: Page, viewport: ViewportSize): Promise<TalkCard> {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize(viewport);
  await openTalk(page);
  await expect(labelsOf(page)).toHaveCount(LABEL_COUNT);
  const boyLabel = await boxOf(labelsOf(page).last());
  const words = await callOf(page)
    .locator('p:not([data-part="label-balloon"])')
    .evaluateAll(textBoxes);
  expect(words).toHaveLength(TEXT_COUNT);
  return {
    call: await boxOf(callOf(page)),
    girlLabel: await boxOf(labelsOf(page).first()),
    lastEdge: boyLabel.x + boyLabel.width,
    words,
  };
}

async function openTalk(page: Page): Promise<void> {
  await page.goto('/');
  await callOf(page).scrollIntoViewIfNeeded();
}

function textBoxes(texts: ReadonlyArray<Element>): Box[] {
  return texts.map((text) => {
    const range = document.createRange();
    range.selectNodeContents(text);
    return range.getBoundingClientRect();
  });
}

type TalkCard = { call: Box; girlLabel: Box; lastEdge: number; words: Box[] };

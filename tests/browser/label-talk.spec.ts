import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxesOf, boxOf, overlappingPairs, overlaps } from '#tests/browser/helpers/boxes';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const EDGE_IN_PIXELS = 1;
const HIDDEN = '0';
const POLL_TIME = 50;
const ROW_IN_PIXELS = 2;
const SHOWN = '1';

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
    const labels = await boxesOf(callOf(page).locator('[data-part="label-with-student"]'));
    const [girlLabel, boyLabel] = labels;
    expect(boyLabel?.x).toBeGreaterThan(girlLabel?.x ?? Infinity);
    expect(Math.abs((boyLabel?.y ?? Infinity) - (girlLabel?.y ?? 0))).toBeLessThan(ROW_IN_PIXELS);
    const words = await boxOf(callOf(page).getByText(copy.text.labelExtraIntro));
    const parts = [balloons, labels, words]
      .flat()
      .map((box, index) => ({ box, name: String(index) }));
    expect(overlappingPairs(parts)).toEqual([]);
    for (const { box } of parts) {
      expect(box.x).toBeGreaterThanOrEqual(call.x - EDGE_IN_PIXELS);
      expect(box.x + box.width).toBeLessThanOrEqual(call.x + call.width + EDGE_IN_PIXELS);
    }
    for (const eyes of await boxesOf(callOf(page).locator('[data-eye]'))) {
      expect(balloons.some((balloon) => overlaps(balloon, eyes))).toBe(false);
    }
  });
}

function balloonsOf(page: Page): Locator {
  return callOf(page).locator('[data-part="label-balloon"]');
}

function callOf(page: Page): Locator {
  return page.locator('[data-part="label-extra-call"]');
}

async function openTalk(page: Page): Promise<void> {
  await page.goto('/');
  await callOf(page).scrollIntoViewIfNeeded();
}

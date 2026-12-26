import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { boxOf, overlaps } from '#tests/browser/helpers/boxes';
import { lineCounts } from '#tests/browser/helpers/lines';
import { settlePage } from '#tests/browser/helpers/motion';
import { saveTheme, ThemeName, tokenColor } from '#tests/browser/helpers/themes';
import {
  desktopViewport,
  largePhoneViewport,
  narrowPhoneViewport,
  phoneViewport,
  sidewaysPhoneViewport,
  sizeName,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const ARM_END_SHARE = 0.964;
const HAND_END_SHARE = 0.94;
const STILL_IN_PIXELS = 1;

for (const size of [narrowPhoneViewport, phoneViewport, largePhoneViewport]) {
  test(`the arm and the hand of the owner show whole on the story card at ${sizeName(
    size,
  )} @no-tablet`, async ({ page }) => {
    await page.setViewportSize(size);
    const { card, picture, words } = await openStory(page);
    const cardBox = await boxOf(card);
    const pictureBox = await boxOf(picture);
    const wordsBox = await boxOf(words);
    expect(pictureBox.x).toBeGreaterThan(cardBox.x);
    expect(pictureBox.x + pictureBox.width * ARM_END_SHARE).toBeLessThan(cardBox.x + cardBox.width);
    expect(pictureBox.y).toBeGreaterThan(cardBox.y);
    expect(pictureBox.y + pictureBox.height * HAND_END_SHARE).toBeLessThan(wordsBox.y);
  });
}

test('the words of the story slide over its still title and photo on a phone @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(phoneViewport);
  const { picture, title, words } = await openStory(page);
  const main = page.getByRole('main');
  const pictureBefore = await boxOf(picture);
  const titleBefore = await boxOf(title);
  expect(overlaps(titleBefore, await boxOf(words))).toBe(false);
  await main.focus();
  await expect(async () => {
    await main.press('ArrowDown');
    expect(overlaps(await boxOf(title), await boxOf(words))).toBe(true);
  }).toPass();
  await expect(title).toBeInViewport();
  const pictureAfter = await boxOf(picture);
  const titleAfter = await boxOf(title);
  const drift = titleAfter.y - pictureAfter.y - (titleBefore.y - pictureBefore.y);
  expect(Math.abs(drift)).toBeLessThan(STILL_IN_PIXELS);
});

for (const theme of [ThemeName.DARK, ThemeName.LIGHT]) {
  test(`nothing shows behind the words of the story in the ${theme} theme @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(phoneViewport);
    await saveTheme(page, theme);
    const { words } = await openStory(page);
    await expect(words).toHaveCSS('background-color', await tokenColor(page, '--color-surface'));
    await expect(words).toHaveCSS('opacity', '1');
  });
}

for (const { lines, size } of [
  { lines: 3, size: narrowPhoneViewport },
  { lines: 3, size: largePhoneViewport },
  { lines: 1, size: sidewaysPhoneViewport },
  { lines: 1, size: desktopViewport },
]) {
  test(`the title of the story has its own number of lines at ${sizeName(
    size,
  )} @no-tablet`, async ({ page }) => {
    await page.setViewportSize(size);
    const { title } = await openStory(page);
    expect(await lineCounts(title)).toStrictEqual([lines]);
  });
}

for (const size of [sidewaysPhoneViewport, tabletViewport, desktopViewport]) {
  test(`the photo of the owner stays apart from the words of the story at ${sizeName(
    size,
  )} @no-tablet`, async ({ page }) => {
    await page.setViewportSize(size);
    const { picture, title, words } = await openStory(page);
    const pictureBox = await boxOf(picture);
    expect(overlaps(pictureBox, await boxOf(title))).toBe(false);
    expect(overlaps(pictureBox, await boxOf(words))).toBe(false);
  });
}

async function openStory(page: Page): Promise<Story> {
  await page.goto('/');
  const photo = page.locator('[data-part="story-photo"]');
  const card = page.locator('[data-variant="plain"]').filter({ has: photo });
  const story = {
    card,
    picture: photo.getByRole('img'),
    title: card.locator('[data-part="section-title"]'),
    words: card.locator('[data-part="story-words"]'),
  };
  await story.picture.scrollIntoViewIfNeeded();
  await settlePage(page);
  return story;
}

type Story = { card: Locator; picture: Locator; title: Locator; words: Locator };

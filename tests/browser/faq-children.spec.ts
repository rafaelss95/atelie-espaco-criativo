import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { boxOf, horizontalOverflow } from '#tests/browser/helpers/boxes';
import {
  desktopViewport,
  laptopViewport,
  largeDesktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  sizeName,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const CHILD_COUNT = 2;
const HEAD_SHARE = 0.1;
const TILT_IN_PIXELS = 30;

for (const viewport of [desktopViewport, tabletViewport, phoneViewport, narrowPhoneViewport]) {
  test(`each child of the questions speaks above its own head at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const children = page.locator('[data-part="faq-child"]');
    await expect(children).toHaveCount(CHILD_COUNT);
    for (const child of await children.all()) {
      await child.scrollIntoViewIfNeeded();
      const bubble = await boxOf(child.locator('[data-part="faq-bubble"]'));
      const picture = await boxOf(child.locator('[data-part="school-child"]'));
      expect(bubble.y + bubble.height).toBeLessThan(picture.y + picture.height * HEAD_SHARE);
      const spaceBefore = bubble.x - picture.x;
      const spaceAfter = picture.x + picture.width - bubble.x - bubble.width;
      expect(Math.abs(spaceBefore - spaceAfter)).toBeLessThanOrEqual(TILT_IN_PIXELS);
      expect(bubble.x).toBeGreaterThan(0);
      expect(bubble.x + bubble.width).toBeLessThan(viewport.width);
    }
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
  });
}

test('the questions leave room for the children on a wide screen @no-tablet', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto('/');
  const side = page.locator('[data-part="faq-side"]');
  await side.scrollIntoViewIfNeeded();
  const question = await boxOf(page.locator('[data-part="faq-item"]').first());
  const sideBox = await boxOf(side);
  expect(sideBox.x + sideBox.width).toBeLessThan(question.x);
});

for (const viewport of [largeDesktopViewport, desktopViewport, laptopViewport, tabletViewport]) {
  test(`the question button is as wide as the two children at ${sizeName(
    viewport,
  )} @no-tablet`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const children = page.locator('[data-part="faq-child"]');
    const first = await boxOf(children.first());
    const last = await boxOf(children.last());
    const question = await boxOf(page.locator('[data-part="faq-whatsapp"]'));
    expect(question.x).toBeCloseTo(first.x, 0);
    expect(question.x + question.width).toBeCloseTo(last.x + last.width, 0);
  });
}

test('the bubbles appear one after the other', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-part="faq-children"]').scrollIntoViewIfNeeded();
  const bubbles = page.locator('[data-part="faq-bubble"]');
  await expect(bubbles.first()).toHaveCSS('opacity', '1');
  await expect(bubbles.last()).toHaveCSS('opacity', '1');
});

test('the bubbles appear again each time the visitor comes back to the children @safari', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const children = page.locator('[data-part="faq-children"]');
  const bubbles = page.locator('[data-part="faq-bubble"]');
  await children.scrollIntoViewIfNeeded();
  await expect.poll(() => arrivalsOf(bubbles.last())).toEqual(['faq-children-speak finished']);
  const firstStart = await startOf(bubbles.last());
  await page.locator('[data-part="hero-stage"]').scrollIntoViewIfNeeded();
  await expect(bubbles.first()).toHaveCSS('opacity', '0');
  await expect(bubbles.last()).toHaveCSS('opacity', '0');
  await children.scrollIntoViewIfNeeded();
  await expect.poll(() => arrivalsOf(bubbles.last())).toEqual(['faq-children-speak finished']);
  expect(await startOf(bubbles.last())).toBeGreaterThan(firstStart);
  await expect(bubbles.first()).toHaveCSS('opacity', '1');
});

test('an open answer stays as it is when the visitor comes back to it', async ({ page }) => {
  const { bubble, item } = await openAnswer(page);
  const firstStart = await startOf(bubble);
  await page.locator('[data-part="hero-stage"]').scrollIntoViewIfNeeded();
  await expect(item).not.toBeInViewport();
  await item.scrollIntoViewIfNeeded();
  await expect(item).toHaveAttribute('open', '');
  expect(await startOf(bubble)).toBe(firstStart);
  await expect(bubble).toHaveCSS('opacity', '1');
});

test('the children look at the list when a question opens', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const children = page.locator('[data-part="faq-children"]');
  const pictures = children.locator('[data-part="faq-child-picture"]');
  await children.scrollIntoViewIfNeeded();
  await expect(pictures.first()).toHaveCSS('animation-name', 'faq-children-hop');
  await page.locator('[data-part="faq-item"] summary').nth(1).click();
  for (const picture of await pictures.all()) {
    await expect(picture).toHaveCSS('animation-name', 'faq-children-look');
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(pictures.first()).toHaveCSS('animation-name', 'none');
});

for (const viewport of [desktopViewport, tabletViewport, phoneViewport, narrowPhoneViewport]) {
  test(`a child answers inside each question at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.locator('[data-part="faq-item"] summary').first().click();
    for (const item of await page.locator('[data-part="faq-item"]').all()) {
      await item.locator('summary').click();
      const child = await boxOf(item.locator('[data-part="school-child"]'));
      const bubble = await boxOf(item.locator('[data-part="faq-answer-bubble"]'));
      const card = await boxOf(item);
      expect(child.x).toBeGreaterThan(card.x);
      expect(child.x + child.width).toBeLessThan(bubble.x);
      expect(child.y + child.height).toBeLessThan(card.y + card.height);
      expect(bubble.x + bubble.width).toBeLessThan(card.x + card.width);
    }
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
  });
}

test('the children of the questions blink, talk, and answer while a question is open', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const pair = page.locator('[data-part="faq-children"]');
  await pair.scrollIntoViewIfNeeded();
  await expect(pair.locator('[data-alive]')).toHaveCount(CHILD_COUNT);
  const mouths = pair.locator('[data-pose="mouth"]');
  await expect(mouths.first()).toHaveAttribute('style', /transform/v);
  const item = page.locator('[data-part="faq-item"]').nth(1);
  await item.locator('summary').click();
  await expect(item.locator('[data-pose="mouth"]').first()).toHaveAttribute('style', /transform/v);
  await item.locator('summary').click();
  await expect(item.locator('[data-pose="mouth"]')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(pair.locator('[data-alive]')).toHaveCount(0);
  await expect(pair.locator('img').first()).toBeVisible();
});

test('the child and its bubble arrive each time an answer opens', async ({ page }) => {
  const { bubble, item } = await openAnswer(page);
  const child = item.locator('[data-part="faq-answer-child"]');
  const question = item.locator('summary');
  await expect.poll(() => arrivalsOf(child)).toEqual(['faq-answer-arrive finished']);
  const firstStart = await startOf(bubble);
  await question.click();
  await expect(item).not.toHaveAttribute('open');
  await question.click();
  await expect.poll(() => startOf(bubble)).toBeGreaterThan(firstStart);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => arrivalsOf(bubble)).toEqual([]);
  await expect.poll(() => arrivalsOf(child)).toEqual([]);
});

function arrivalsOf(part: Locator): Promise<string[]> {
  return part.evaluate((element) =>
    element
      .getAnimations()
      .map((animation) =>
        animation instanceof CSSAnimation
          ? `${animation.animationName} ${animation.playState}`
          : animation.playState,
      ),
  );
}

async function openAnswer(page: Page): Promise<OpenAnswer> {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const item = page.locator('[data-part="faq-item"]').nth(1);
  const bubble = item.locator('[data-part="faq-answer-bubble"]');
  await item.locator('summary').click();
  await expect.poll(() => arrivalsOf(bubble)).toEqual(['faq-answer-speak finished']);
  return { bubble, item };
}

function startOf(part: Locator): Promise<number> {
  return part.evaluate((element) => {
    const [animation] = element.getAnimations();
    return Number(animation?.startTime ?? 0);
  });
}

type OpenAnswer = { bubble: Locator; item: Locator };

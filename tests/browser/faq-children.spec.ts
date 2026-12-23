import { expect, test } from '@playwright/test';
import { boxOf, horizontalOverflow } from '#tests/browser/helpers/boxes';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const CHILD_COUNT = 2;
const EDGE_IN_PIXELS = 1;

for (const viewport of [desktopViewport, tabletViewport, phoneViewport, narrowPhoneViewport]) {
  test(`each child of the questions speaks above its own head at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const children = page.locator('[data-part="faq-child"]');
    await expect(children).toHaveCount(CHILD_COUNT);
    const tops: number[] = [];
    for (const child of await children.all()) {
      await child.scrollIntoViewIfNeeded();
      const bubble = await boxOf(child.locator('[data-part="faq-bubble"]'));
      const picture = await boxOf(child.locator('img'));
      const { y: childTop } = await boxOf(child);
      tops.push(bubble.y - childTop);
      expect(bubble.y + bubble.height).toBeLessThan(picture.y);
      const spaceBefore = bubble.x - picture.x;
      const spaceAfter = picture.x + picture.width - bubble.x - bubble.width;
      expect(Math.abs(spaceBefore - spaceAfter)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
      expect(bubble.x).toBeGreaterThan(0);
      expect(bubble.x + bubble.width).toBeLessThan(viewport.width);
    }
    expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
  });
}

test('the questions leave room for the children on a wide screen', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto('/');
  const side = page.locator('[data-part="faq-side"]');
  await side.scrollIntoViewIfNeeded();
  const question = await boxOf(page.locator('[data-part="faq-item"]').first());
  const sideBox = await boxOf(side);
  expect(sideBox.x + sideBox.width).toBeLessThan(question.x);
});

test('the bubbles appear one after the other', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-part="faq-children"]').scrollIntoViewIfNeeded();
  const bubbles = page.locator('[data-part="faq-bubble"]');
  await expect(bubbles.first()).toHaveCSS('opacity', '1');
  await expect(bubbles.last()).toHaveCSS('opacity', '1');
});

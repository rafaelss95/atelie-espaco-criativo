import { expect, test } from '@playwright/test';
import { activeSchoolLabels } from '#source/school-labels';
import { boxOf, centerOf } from '#tests/browser/helpers/boxes';
import { lineCounts } from '#tests/browser/helpers/lines';
import { withoutMotion } from '#tests/browser/helpers/motion';
import {
  laptopViewport,
  largePhoneViewport,
  narrowPhoneViewport,
  phoneViewport,
  smallPhoneViewport,
} from '#tests/browser/helpers/viewports';

const DETAIL_LINES = 2;
const EDGE_IN_PIXELS = 2;
const labels = await activeSchoolLabels();
const sheetSlugs = ['cartela-avulsa', 'cartela-avulsa-mista'];

test.use(withoutMotion);

for (const viewport of [
  narrowPhoneViewport,
  smallPhoneViewport,
  phoneViewport,
  largePhoneViewport,
  laptopViewport,
]) {
  test(`the tops of the two sheets are equally tall at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    const heights = new Set<number>();
    for (const slug of sheetSlugs) {
      await page.goto(`/catalogo/${slug}`);
      const { height } = await boxOf(page.locator('[data-part="item-summary"]'));
      heights.add(height);
    }
    expect([...heights]).toHaveLength(1);
  });
}

for (const viewport of [narrowPhoneViewport, phoneViewport, largePhoneViewport]) {
  test(`the material of every item stands on the right of its name at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const { material, materialUse, slug } of labels) {
      await page.goto(`/catalogo/${slug}`);
      const summary = page.locator('[data-part="item-summary"]');
      const top = await boxOf(summary);
      const name = await boxOf(summary.locator('[data-part="item-summary-title"]'));
      const details = summary.locator('[data-part="item-summary-material"]');
      const words = await boxOf(details);
      await expect(details, slug).toHaveText(`${material} ${materialUse}`);
      await expect(details, slug).toHaveCSS('text-align', 'end');
      expect(words.x, slug).toBeGreaterThan(name.x + name.width);
      const roomAfter = top.x + top.width - words.x - words.width;
      expect(Math.abs(roomAfter - (name.x - top.x)), slug).toBeLessThanOrEqual(EDGE_IN_PIXELS);
      const difference = centerOf(words).top - centerOf(name).top;
      expect(Math.abs(difference), slug).toBeLessThanOrEqual(EDGE_IN_PIXELS);
    }
  });
}

test('a narrow phone never breaks a word of a name @no-tablet', async ({ page }) => {
  await page.setViewportSize(narrowPhoneViewport);
  for (const { name, slug } of labels) {
    await page.goto(`/catalogo/${slug}`);
    const [lines] = await lineCounts(page.locator('[data-part="item-summary-title"]'));
    expect(lines, slug).toBeLessThanOrEqual(name.split(' ').length);
  }
});

test('the material of every item and its use take a line each on a large phone @safari @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(largePhoneViewport);
  for (const { slug } of labels) {
    await page.goto(`/catalogo/${slug}`);
    const [lines] = await lineCounts(page.locator('[data-part="item-summary-material"]'));
    expect(lines, slug).toBe(DETAIL_LINES);
  }
});

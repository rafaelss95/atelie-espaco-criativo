import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { activeSchoolLabels } from '#source/school-labels';
import { boxOf, centerOf } from '#tests/browser/helpers/boxes';
import { withoutMotion } from '#tests/browser/helpers/motion';
import {
  laptopViewport,
  largePhoneViewport,
  phoneViewport,
  smallPhoneViewport,
} from '#tests/browser/helpers/viewports';

const LINE_IN_PIXELS = 1;
const labels = await activeSchoolLabels();
const sheetSlugs = ['cartela-avulsa', 'cartela-avulsa-mista'];

test.use(withoutMotion);

for (const viewport of [smallPhoneViewport, phoneViewport, largePhoneViewport, laptopViewport]) {
  test(`the tops of the two sheets are equally tall at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    const heights = new Set<number>();
    for (const slug of sheetSlugs) {
      await page.goto(`/catalogo/${slug}`);
      const { height } = await boxOf(page.locator('[data-part="school-label-summary"]'));
      heights.add(height);
    }
    expect([...heights]).toHaveLength(1);
  });
}

for (const viewport of [phoneViewport, largePhoneViewport]) {
  test(`the former price of every item stands beside its name at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const { slug } of labels) {
      await page.goto(`/catalogo/${slug}`);
      const summary = page.locator('[data-part="school-label-summary"]');
      const name = await boxOf(summary.locator('[data-part="label-title"]'));
      const price = await boxOf(summary.locator('[data-amount="former"]'));
      expect(centerOf(price).top, slug).toBeGreaterThan(name.y);
      expect(centerOf(price).top, slug).toBeLessThan(name.y + name.height);
      expect(price.x, slug).toBeGreaterThan(name.x + name.width);
    }
  });
}

for (const viewport of [phoneViewport, largePhoneViewport]) {
  test(`the words of the price stand on the two lines of the name of a sheet at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/catalogo/cartela-avulsa-mista');
    const summary = page.locator('[data-part="school-label-summary"]');
    const distance = await summary.locator('[data-part="label-title"]').evaluate(lineDistance);
    const former = await boxOf(summary.getByText(copy.text.startingPriceLabel));
    const final = await boxOf(summary.getByText(copy.text.priceForOnlyWords, { exact: true }));
    expect(distance).toBeGreaterThan(0);
    expect(Math.abs(final.y - former.y - distance)).toBeLessThanOrEqual(LINE_IN_PIXELS);
  });
}

function lineDistance(name: Element): number {
  const range = document.createRange();
  range.selectNodeContents(name);
  const { height } = range.getBoundingClientRect();
  const [line] = range.getClientRects();
  return height - (line?.height ?? height);
}

import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, expectInsideScreen } from '#tests/browser/helpers/boxes';
import { lineCounts } from '#tests/browser/helpers/lines';
import { settle } from '#tests/browser/helpers/motion';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const FACT_COUNT = 4;
const LINE_COUNT = 2;
const TITLE_GAP_IN_PIXELS = 24;

for (const viewport of [desktopViewport, tabletViewport, phoneViewport, narrowPhoneViewport]) {
  test(`every fact of the labels takes two lines at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const facts = page.locator('[data-part="label-fact"]');
    await expect(facts).toHaveCount(FACT_COUNT);
    for (const fact of await facts.all()) {
      await fact.scrollIntoViewIfNeeded();
      const [lineCount] = await lineCounts(fact);
      expect(lineCount).toBeLessThanOrEqual(LINE_COUNT);
      if (viewport.width >= tabletViewport.width) {
        expect(lineCount).toBe(LINE_COUNT);
      }
      await expectInsideScreen(fact);
    }
    const section = page.getByRole('region', { name: copy.text.labelFactsHeading });
    await settle(section);
    const title = await boxOf(section.locator('[data-part="section-title"]'));
    const summary = await boxOf(section.locator('[data-part="label-facts"]'));
    expect(summary.y - title.y - title.height).toBeGreaterThanOrEqual(TITLE_GAP_IN_PIXELS);
  });
}

test('every fact of the labels stays inside a narrow phone with larger letters @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(narrowPhoneViewport);
  await page.goto('/');
  await page.addStyleTag({ content: ':root { font-size: 130%; }' });
  for (const fact of await page.locator('[data-part="label-fact"]').all()) {
    await fact.scrollIntoViewIfNeeded();
    expect(
      await fact.evaluate((element) => element.scrollWidth - element.clientWidth),
    ).toBeLessThanOrEqual(0);
  }
});

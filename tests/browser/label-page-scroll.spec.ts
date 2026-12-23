import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { activeSchoolLabels } from '#source/school-labels';

const EDGE_IN_PIXELS = 1;
const LAPTOP_HEIGHT_IN_PIXELS = 790;
const LAPTOP_WIDTH_IN_PIXELS = 1440;
const TALL_HEIGHT_IN_PIXELS = 1400;
const labels = await activeSchoolLabels();

for (const slug of ['kit-basico', 'kit-ideal', 'chaveiro', 'colecao-aluninhos']) {
  test(`the page of ${slug} fits a laptop without scrolling`, async ({ page }) => {
    await page.setViewportSize({ height: LAPTOP_HEIGHT_IN_PIXELS, width: LAPTOP_WIDTH_IN_PIXELS });
    await page.goto(`/etiquetas/${slug}`);
    await expectWhole(page);
  });
}

test('no label page scrolls on a screen that shows it whole', async ({ page }) => {
  await page.setViewportSize({ height: TALL_HEIGHT_IN_PIXELS, width: LAPTOP_WIDTH_IN_PIXELS });
  for (const { slug } of labels) {
    await page.goto(`/etiquetas/${slug}`);
    await expectWhole(page);
  }
});

async function expectWhole(page: Page): Promise<void> {
  const main = page.getByRole('main');
  await expect
    .poll(() =>
      main.evaluate((element) => element.scrollHeight - element.getBoundingClientRect().height),
    )
    .toBeLessThan(EDGE_IN_PIXELS);
}

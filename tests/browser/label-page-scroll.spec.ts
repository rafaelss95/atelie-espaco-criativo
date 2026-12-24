import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { SchoolLabelCategory } from '#source/school-label-category';
import { activeSchoolLabels } from '#source/school-labels';
import { boxOf } from '#tests/browser/helpers/boxes';
import { sizeName } from '#tests/browser/helpers/viewports';

const EDGE_IN_PIXELS = 1;
const END_SPACE_IN_PIXELS = 18;
const laptopScreen = { height: 790, width: 1440 };
const lowScreen = { height: 719, width: 1440 };
const narrowLaptopScreen = { height: 824, width: 1384 };
const splitCategories = new Set([SchoolLabelCategory.KIT, SchoolLabelCategory.SHEET]);
const tallScreen = { height: 1400, width: 1440 };
const labels = await activeSchoolLabels();
const splitLabels = labels.filter(({ category }) => splitCategories.has(category));

for (const { screen, shownLabels } of [
  { screen: laptopScreen, shownLabels: labels },
  { screen: lowScreen, shownLabels: splitLabels },
  { screen: narrowLaptopScreen, shownLabels: labels },
]) {
  test(`a laptop of ${sizeName(screen)} shows the picture and the whole order of a label @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(screen);
    for (const { slug } of shownLabels) {
      await page.goto(`/etiquetas/${slug}`);
      for (const part of ['label-contents', 'label-order-link']) {
        const box = await boxOf(page.locator(`[data-part="${part}"]`));
        expect(box.y + box.height, `${part} of ${slug}`).toBeLessThanOrEqual(screen.height);
      }
    }
  });
}

test('the pages of the keychain, of a kit, and of a sheet fit a laptop without scrolling @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(laptopScreen);
  for (const slug of ['chaveiro', ...splitLabels.map((label) => label.slug)]) {
    await page.goto(`/etiquetas/${slug}`);
    await expectWhole(page);
  }
});

test('no label page scrolls on a screen that shows it whole @no-tablet', async ({ page }) => {
  await page.setViewportSize(tallScreen);
  for (const { slug } of labels) {
    await page.goto(`/etiquetas/${slug}`);
    await expectWhole(page);
  }
});

test('the page of a label ends as far from the footer as it starts from the header @mouse', async ({
  page,
}) => {
  await page.setViewportSize(lowScreen);
  await page.goto('/etiquetas/cartela-avulsa');
  const footer = page.locator('[data-part="footer"]');
  await page.getByRole('main').hover();
  await expect
    .poll(async () => {
      await page.mouse.wheel(0, lowScreen.height);
      const order = await boxOf(page.locator('[data-part="label-order-link"]'));
      const { y: footerTop } = await boxOf(footer);
      return Math.abs(footerTop - order.y - order.height - END_SPACE_IN_PIXELS);
    })
    .toBeLessThanOrEqual(EDGE_IN_PIXELS);
});

async function expectWhole(page: Page): Promise<void> {
  const main = page.getByRole('main');
  await expect
    .poll(() =>
      main.evaluate((element) => element.scrollHeight - element.getBoundingClientRect().height),
    )
    .toBeLessThan(EDGE_IN_PIXELS);
}

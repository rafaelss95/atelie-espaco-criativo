import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { activeSchoolLabels } from '#source/school-labels';
import { boxOf } from '#tests/browser/helpers/boxes';

const EDGE_IN_PIXELS = 1;
const END_SPACE_IN_PIXELS = 18;
const kitScreen = { height: 1000, width: 1440 };
const laptopScreen = { height: 790, width: 1440 };
const tallScreen = { height: 1400, width: 1440 };
const labels = await activeSchoolLabels();

for (const slug of ['chaveiro', 'colecao-aluninhos']) {
  test(`the page of ${slug} fits a laptop without scrolling`, async ({ page }) => {
    await page.setViewportSize(laptopScreen);
    await page.goto(`/etiquetas/${slug}`);
    await expectWhole(page);
  });
}

test('the page of a kit shows its whole picture and fits the screen', async ({ page }) => {
  await page.setViewportSize(kitScreen);
  for (const slug of ['kit-maternal', 'kit-basico', 'kit-ideal', 'kit-completo']) {
    await page.goto(`/etiquetas/${slug}`);
    await expectWhole(page);
    const picture = page.locator('[data-part="school-label-picture"]').first();
    const { height, width } = await boxOf(picture);
    const drawnHeight = Number(await picture.getAttribute('height'));
    const drawnWidth = Number(await picture.getAttribute('width'));
    expect(width / height).toBeCloseTo(drawnWidth / drawnHeight, 1);
  }
});

test('no label page scrolls on a screen that shows it whole', async ({ page }) => {
  await page.setViewportSize(tallScreen);
  for (const { slug } of labels) {
    await page.goto(`/etiquetas/${slug}`);
    await expectWhole(page);
  }
});

test('the page of a label ends as far from the footer as it starts from the header @mouse', async ({
  page,
}) => {
  await page.setViewportSize(laptopScreen);
  await page.goto('/etiquetas/cartela-avulsa');
  const footer = page.locator('[data-part="footer"]');
  await page.getByRole('main').hover();
  await expect
    .poll(async () => {
      await page.mouse.wheel(0, laptopScreen.height);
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

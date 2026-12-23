import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { activeSchoolLabels } from '#source/school-labels';
import { boxOf, centerOf } from '#tests/browser/helpers/boxes';

const EDGE_IN_PIXELS = 1;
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
    const shape = await picture.evaluate(naturalAndShownRatio);
    expect(shape.shown).toBeCloseTo(shape.natural, 1);
  }
});

test('no label page scrolls on a screen that shows it whole', async ({ page }) => {
  await page.setViewportSize(tallScreen);
  for (const { slug } of labels) {
    await page.goto(`/etiquetas/${slug}`);
    await expectWhole(page);
  }
});

for (const slug of ['kit-basico', 'kit-maternal']) {
  test(`the order button of ${slug} lines up with the button of the sizes`, async ({ page }) => {
    await page.setViewportSize(laptopScreen);
    await page.goto(`/etiquetas/${slug}`);
    const main = page.getByRole('main');
    const order = main.getByRole('link', { name: copy.text.orderOnWhatsAppLabel });
    const sizes = main.getByRole('button', { name: copy.text.labelSizesLink });
    await expect(async () => {
      const drift = centerOf(await boxOf(order)).top - centerOf(await boxOf(sizes)).top;
      expect(Math.abs(drift)).toBeLessThan(EDGE_IN_PIXELS);
    }).toPass();
  });
}

async function expectWhole(page: Page): Promise<void> {
  const main = page.getByRole('main');
  await expect
    .poll(() =>
      main.evaluate((element) => element.scrollHeight - element.getBoundingClientRect().height),
    )
    .toBeLessThan(EDGE_IN_PIXELS);
}

function naturalAndShownRatio(element: Element): { natural: number; shown: number } {
  const { height, width } = element.getBoundingClientRect();
  const natural = Number(element.getAttribute('width')) / Number(element.getAttribute('height'));
  return { natural, shown: width / height };
}

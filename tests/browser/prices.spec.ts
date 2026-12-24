import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { styleOf } from '#tests/browser/helpers/colors';
import { saveTheme, ThemeName, tokenColor } from '#tests/browser/helpers/themes';

const CHOICE_COUNT = 2;
const STICKER_PATH = '/etiquetas/adesivo-de-vinil';
const paths = ['/', STICKER_PATH, '/etiquetas/cartela-avulsa', '/etiquetas/kit-basico'];
const startingPricesBySlug = {
  'adesivo-de-vinil': 'A partir de R$ 7,90 por apenas R$ 7,00',
  'cartela-avulsa': 'A partir de R$ 16,50 por apenas R$ 15,00',
  'cartela-avulsa-mista': 'A partir de R$ 19,90 por apenas R$ 18,00',
};

for (const theme of Object.values(ThemeName)) {
  for (const path of paths) {
    test(`only the final price takes the accent color on ${path} in the ${theme} theme`, async ({
      page,
    }) => {
      await saveTheme(page, theme);
      await page.goto(path);
      const main = page.getByRole('main');
      const accent = await tokenColor(page, '--color-accent');
      const muted = await tokenColor(page, '--color-text-muted');
      const finalPrices = await main.locator('[data-amount="final"]').all();
      const formerPrices = await main.locator('[data-amount="former"]').all();
      expect(formerPrices.length).toBeGreaterThan(0);
      expect(finalPrices.length).toBeGreaterThanOrEqual(formerPrices.length);
      for (const price of finalPrices) {
        expect(await styleOf(price, 'color')).toBe(accent);
      }
      for (const price of formerPrices) {
        expect(await styleOf(price, 'color')).toBe(muted);
      }
    });
  }

  test(`the prices of the choices are readable in the ${theme} theme`, async ({ page }) => {
    await saveTheme(page, theme);
    await page.goto(STICKER_PATH);
    const { violations } = await new AxeBuilder({ page })
      .include('[data-part="label-form"]')
      .withRules(['color-contrast'])
      .analyze();
    expect(violations).toEqual([]);
  });
}

for (const [slug, startingPrice] of Object.entries(startingPricesBySlug)) {
  test(`the price beside the name of ${slug} stays the same with any choice`, async ({ page }) => {
    await page.goto(`/etiquetas/${slug}`);
    const summary = page.locator('[data-part="school-label-summary"]');
    await expect(summary).toContainText(startingPrice);
    for (const choice of await page.getByRole('main').getByRole('radio').all()) {
      await choice.check();
      await expect(summary).toContainText(startingPrice);
    }
  });
}

test('the details of a label leave the prices to the choices', async ({ page }) => {
  await page.goto(STICKER_PATH);
  await expect(page.locator('[data-part="choice-face"]')).toHaveCount(CHOICE_COUNT);
  await expect(page.locator('[data-part="school-label-facts"]')).not.toContainText('R$');
});

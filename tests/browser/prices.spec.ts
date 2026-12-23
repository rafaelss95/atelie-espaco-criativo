import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { styleOf } from '#tests/browser/helpers/colors';
import { saveTheme, ThemeName, tokenColor } from '#tests/browser/helpers/themes';

const CHOICE_COUNT = 2;
const STICKER_PATH = '/etiquetas/adesivo-de-vinil';
const SHEET_PATH = '/etiquetas/cartela-avulsa';
const paths = ['/', STICKER_PATH, SHEET_PATH, '/etiquetas/kit-basico'];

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
      const hiddenPriceCount = path === SHEET_PATH ? CHOICE_COUNT : 0;
      expect(finalPrices).toHaveLength(formerPrices.length + hiddenPriceCount);
      expect(formerPrices.length).toBeGreaterThan(0);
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

test('the details of a label leave the prices to the choices', async ({ page }) => {
  await page.goto(STICKER_PATH);
  await expect(page.locator('[data-part="choice-price"]')).toHaveCount(CHOICE_COUNT);
  await expect(page.locator('[data-part="school-label-facts"]')).not.toContainText('R$');
});

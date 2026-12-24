import type { Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Box } from '#tests/browser/helpers/boxes';
import { copy } from '#source/copy';
import { activeSchoolLabels } from '#source/school-labels';
import { boxOf } from '#tests/browser/helpers/boxes';
import { contrastOf, styleOf } from '#tests/browser/helpers/colors';
import { saveTheme, ThemeName, tokenColor } from '#tests/browser/helpers/themes';
import { desktopViewport, narrowPhoneViewport } from '#tests/browser/helpers/viewports';

const CHOICE_COUNT = 2;
const EDGE_IN_PIXELS = 2;
const READABLE_CONTRAST = 3;
const SHEET_PATH = '/etiquetas/cartela-avulsa';
const STICKER_PATH = '/etiquetas/adesivo-de-vinil';
const paths = ['/', STICKER_PATH, SHEET_PATH, '/etiquetas/kit-basico'];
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

  test(`the strike of a former price runs behind its digits in the ${theme} theme`, async ({
    page,
  }) => {
    await saveTheme(page, theme);
    for (const path of ['/', SHEET_PATH]) {
      await page.goto(path);
      const price = page.locator('[data-amount="former"]').filter({ visible: true }).first();
      const { digits, layer, strike } = await price.evaluate(strikeOf);
      expect(layer, path).toBe('-1');
      expect(contrastOf(digits, strike), path).toBeGreaterThanOrEqual(READABLE_CONTRAST);
    }
  });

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

test('the name of every label stands at the top, beside its former price, on a wide screen', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const { slug } of await activeSchoolLabels()) {
    const { former, name, summary } = await summaryBoxes(page, slug);
    expect(name.y - summary.y, slug).toBeLessThanOrEqual(EDGE_IN_PIXELS);
    expect(name.x + name.width, slug).toBeLessThan(former.x);
    expect(former.y + former.height, slug).toBeLessThanOrEqual(name.y + name.height);
  }
});

test('the reduced price of every label takes the line below its former price on a wide screen', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const { slug } of await activeSchoolLabels()) {
    const { former, reduction } = await summaryBoxes(page, slug);
    expect(reduction.y, slug).toBeGreaterThanOrEqual(former.y + former.height);
  }
});

test('the words of a reduction keep to the line of the reduced price on a narrow phone', async ({
  page,
}) => {
  await page.setViewportSize(narrowPhoneViewport);
  for (const { slug } of await activeSchoolLabels()) {
    const { final, reduction } = await summaryBoxes(page, slug);
    expect(Math.abs(reduction.y - final.y), slug).toBeLessThanOrEqual(EDGE_IN_PIXELS);
    expect(reduction.height - final.height, slug).toBeLessThanOrEqual(EDGE_IN_PIXELS);
  }
});

test('the details of a label leave the prices to the choices', async ({ page }) => {
  await page.goto(STICKER_PATH);
  await expect(page.locator('[data-part="choice-face"]')).toHaveCount(CHOICE_COUNT);
  await expect(page.locator('[data-part="school-label-facts"]')).not.toContainText('R$');
});

function strikeOf(price: Element): Strike {
  const line = getComputedStyle(price, '::after');
  return {
    digits: getComputedStyle(price).color,
    layer: line.zIndex,
    strike: line.backgroundColor,
  };
}

async function summaryBoxes(page: Page, slug: string): Promise<SummaryBoxes> {
  await page.goto(`/etiquetas/${slug}`);
  const summary = page.locator('[data-part="school-label-summary"]');
  return {
    final: await boxOf(summary.locator('[data-amount="final"]')),
    former: await boxOf(summary.locator('[data-amount="former"]')),
    name: await boxOf(summary.locator('[data-part="label-title"]')),
    reduction: await boxOf(summary.getByText(copy.text.priceForOnlyWords)),
    summary: await boxOf(summary),
  };
}

type Strike = { digits: string; layer: string; strike: string };

type SummaryBoxes = { final: Box; former: Box; name: Box; reduction: Box; summary: Box };

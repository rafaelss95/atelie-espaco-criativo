import type { Locator, Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { activeSchoolLabels } from '#source/school-labels';
import { boxOf } from '#tests/browser/helpers/boxes';
import { contrastOf, styleOf } from '#tests/browser/helpers/colors';
import { saveTheme, ThemeName, tokenColor } from '#tests/browser/helpers/themes';
import {
  desktopViewport,
  laptopViewport,
  narrowPhoneViewport,
  phoneViewport,
} from '#tests/browser/helpers/viewports';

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
  test(`the price at the top of ${slug} stays the same with any choice on a phone`, async ({
    page,
  }) => {
    await page.setViewportSize(phoneViewport);
    await page.goto(`/etiquetas/${slug}`);
    const price = summaryOf(page).getByText(startingPrice);
    await expect(price).toBeVisible();
    for (const choice of await page.getByRole('main').getByRole('radio').all()) {
      await choice.check();
      await expect(price).toBeVisible();
    }
  });
}

test('the top of every label is equally tall and leaves the price to the total on a wide screen', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  const heights = new Set<number>();
  for (const { slug } of await activeSchoolLabels()) {
    await page.goto(`/etiquetas/${slug}`);
    const summary = summaryOf(page);
    await expect(summary.locator('[data-amount]').filter({ visible: true }), slug).toHaveCount(0);
    const { height } = await boxOf(summary);
    heights.add(height);
  }
  expect([...heights]).toHaveLength(1);
});

test('the words about a label end at the right of its name on a wide screen', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  for (const { path, words } of [
    { path: STICKER_PATH, words: 'Ideal para garrafas e vasilhas.' },
    {
      path: '/etiquetas/kit-basico',
      words: 'Papel fotográfico gloss Ideal para itens não laváveis',
    },
  ]) {
    await page.goto(path);
    const summary = summaryOf(page);
    const text = summary.getByText(words);
    await expect(text).toHaveCSS('text-align', 'right');
    const card = await boxOf(summary);
    const name = await boxOf(summary.locator('[data-part="label-title"]'));
    const box = await boxOf(text);
    expect(box.x, path).toBeGreaterThan(name.x + name.width);
    const roomAfter = card.x + card.width - box.x - box.width;
    expect(Math.abs(roomAfter - (name.x - card.x)), path).toBeLessThanOrEqual(EDGE_IN_PIXELS);
  }
});

test('the former price of every label stands above its total on a wide screen', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const { slug } of await activeSchoolLabels()) {
    await page.goto(`/etiquetas/${slug}`);
    const total = page.locator('[data-part="order-total"]');
    const final = await boxOf(total.locator('[data-part="chosen-total"]'));
    const reduction = await boxOf(total.locator('[data-part="order-total-reduction"]'));
    expect(reduction.y + reduction.height, slug).toBeLessThanOrEqual(final.y);
    const difference = reduction.x + reduction.width - final.x - final.width;
    expect(Math.abs(difference), slug).toBeLessThanOrEqual(EDGE_IN_PIXELS);
  }
});

test('the former price of the total follows the choice and the extra', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(SHEET_PATH);
  const reduction = page.locator('[data-part="order-total-reduction"]');
  await expect(reduction).toHaveText('De R$ 16,50 por apenas');
  await page.getByRole('radio', { name: 'Vinil lavável' }).check();
  await expect(reduction).toHaveText('De R$ 21,90 por apenas');
  await page.getByRole('checkbox', { name: copy.text.labelExtraAdd }).check();
  await expect(reduction).toHaveText('De R$ 49,90 por apenas');
});

for (const viewport of [laptopViewport, phoneViewport]) {
  test(`the former price stays at the top and out of the total at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const { slug } of await activeSchoolLabels()) {
      await page.goto(`/etiquetas/${slug}`);
      await expect(summaryOf(page).locator('[data-amount="former"]'), slug).toBeVisible();
      await expect(page.locator('[data-part="order-total-reduction"]'), slug).toBeHidden();
    }
  });
}

test('the words of a reduction keep to the line of the reduced price on a narrow phone', async ({
  page,
}) => {
  await page.setViewportSize(narrowPhoneViewport);
  for (const { slug } of await activeSchoolLabels()) {
    await page.goto(`/etiquetas/${slug}`);
    const summary = summaryOf(page);
    const final = await boxOf(summary.locator('[data-amount="final"]'));
    const reduction = await boxOf(summary.getByText(copy.text.priceForOnlyWords));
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

function summaryOf(page: Page): Locator {
  return page.locator('[data-part="school-label-summary"]');
}

type Strike = { digits: string; layer: string; strike: string };

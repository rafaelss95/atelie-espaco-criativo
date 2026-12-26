import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import type { Box } from '#tests/browser/helpers/boxes';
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
  smallPhoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const EDGE_IN_PIXELS = 2;
const READABLE_CONTRAST = 3;
const ROOM_IN_PIXELS = 12;
const SHEET_PATH = '/catalogo/cartela-avulsa';
const STICKER_PATH = '/catalogo/adesivo-de-vinil';
const paths = ['/', STICKER_PATH, SHEET_PATH, '/catalogo/kit-basico'];
const startingPricesBySlug = {
  'adesivo-de-vinil': 'A partir de R$ 7,90 por apenas R$ 7,00',
  'cartela-avulsa': 'A partir de R$ 16,50 por apenas R$ 15,00',
  'cartela-avulsa-mista': 'A partir de R$ 19,90 por apenas R$ 18,00',
};
const viewportsWithoutTopPrice = [narrowPhoneViewport, phoneViewport, desktopViewport];

for (const path of paths) {
  test(`only the final price takes the accent color on ${path}`, async ({ page }) => {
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

for (const theme of Object.values(ThemeName)) {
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
}

for (const [slug, startingPrice] of Object.entries(startingPricesBySlug)) {
  test(`the price at the top of ${slug} stays the same with any choice on a small laptop @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(laptopViewport);
    await page.goto(`/catalogo/${slug}`);
    const price = summaryOf(page).getByText(startingPrice);
    await expect(price).toBeVisible();
    for (const choice of await page.getByRole('main').getByRole('radio').all()) {
      await choice.check();
      await expect(price).toBeVisible();
    }
  });
}

test('the top of every label is equally tall on a wide screen @no-tablet', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  const heights = new Set<number>();
  for (const { slug } of await activeSchoolLabels()) {
    await page.goto(`/catalogo/${slug}`);
    const { height } = await boxOf(summaryOf(page));
    heights.add(height);
  }
  expect([...heights]).toHaveLength(1);
});

for (const viewport of viewportsWithoutTopPrice) {
  test(`the top of every label leaves both prices to the total at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const { slug } of await activeSchoolLabels()) {
      await page.goto(`/catalogo/${slug}`);
      const prices = summaryOf(page).locator('[data-amount]').filter({ visible: true });
      await expect(prices, slug).toHaveCount(0);
      const total = page.locator('[data-part="order-total"]');
      await expect(total.locator('[data-part="order-total-reduction"]'), slug).toBeVisible();
      await expect(total.getByText(copy.text.priceForOnlyWords), slug).toBeVisible();
      await expect(total.locator('[data-part="chosen-total"]'), slug).toBeVisible();
    }
  });
}

test('the words about a label end at the right of its name on a wide screen @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const { path, words } of [
    {
      path: SHEET_PATH,
      words: 'Papel fotográfico ou vinil lavável Escolha o material e o tamanho',
    },
    { path: STICKER_PATH, words: 'Vinil lavável, 4x4 cm Ideal para copos, garrafas e vasilhas' },
    {
      path: '/catalogo/kit-basico',
      words: 'Papel fotográfico gloss Ideal para itens não laváveis',
    },
  ]) {
    await page.goto(path);
    const summary = summaryOf(page);
    const text = summary.getByText(words);
    await expect(text).toHaveCSS('text-align', 'end');
    const card = await boxOf(summary);
    const name = await boxOf(summary.locator('[data-part="label-title"]'));
    const box = await boxOf(text);
    expect(box.x, path).toBeGreaterThan(name.x + name.width);
    const roomAfter = card.x + card.width - box.x - box.width;
    expect(Math.abs(roomAfter - (name.x - card.x)), path).toBeLessThanOrEqual(EDGE_IN_PIXELS);
  }
});

test('the former price of every label, the words, and its total share one line on a wide screen @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const { slug } of await activeSchoolLabels()) {
    await page.goto(`/catalogo/${slug}`);
    const { final, reduction, words } = await totalBoxes(page);
    expect(reduction.x + reduction.width, slug).toBeLessThan(words.x);
    expect(words.x + words.width, slug).toBeLessThan(final.x);
    for (const part of [reduction, words]) {
      expect(part.y, slug).toBeGreaterThanOrEqual(final.y);
      expect(part.y + part.height, slug).toBeLessThanOrEqual(final.y + final.height);
    }
  }
});

test('the words of the delivery stand beside the name of the total, away from the words of the price @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(SHEET_PATH);
  const { name, note, reduction } = await totalBoxes(page);
  expect(note.x).toBeGreaterThan(name.x + name.width);
  expect(note.y).toBeLessThan(name.y + name.height);
  expect(note.x + note.width + ROOM_IN_PIXELS).toBeLessThan(reduction.x);
});

test('the former price of the total follows the choice and the extra @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(SHEET_PATH);
  const reduction = page.locator('[data-part="order-total-reduction"]');
  await expect(reduction).toHaveText('De R$ 16,50');
  await page.getByRole('radio', { name: 'Vinil lavável' }).check();
  await expect(reduction).toHaveText('De R$ 21,90');
  await page.getByRole('checkbox', { name: copy.text.studentAdd }).check();
  await expect(reduction).toHaveText('De R$ 49,90');
});

for (const viewport of [laptopViewport, tabletViewport]) {
  test(`the former price stays at the top and out of the total at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const { slug } of await activeSchoolLabels()) {
      await page.goto(`/catalogo/${slug}`);
      await expect(summaryOf(page).locator('[data-amount="former"]'), slug).toBeVisible();
      const total = page.locator('[data-part="order-total"]');
      await expect(total.locator('[data-part="order-total-reduction"]'), slug).toBeHidden();
      await expect(total.getByText(copy.text.priceForOnlyWords), slug).toBeHidden();
    }
  });
}

for (const viewport of [tabletViewport, laptopViewport]) {
  test(`the price ends at the right of the top, below the former one, at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const { slug } of await activeSchoolLabels()) {
      await page.goto(`/catalogo/${slug}`);
      const summary = summaryOf(page);
      const card = await boxOf(summary);
      const final = await boxOf(summary.locator('[data-amount="final"]'));
      const former = await boxOf(summary.locator('[data-amount="former"]'));
      const name = await boxOf(summary.locator('[data-part="label-title"]'));
      const end = card.x + card.width - (name.x - card.x);
      expect(Math.abs(final.x + final.width - end), slug).toBeLessThanOrEqual(EDGE_IN_PIXELS);
      expect(Math.abs(former.x + former.width - end), slug).toBeLessThanOrEqual(EDGE_IN_PIXELS);
      expect(former.y + former.height, slug).toBeLessThanOrEqual(final.y);
    }
  });
}

for (const viewport of [narrowPhoneViewport, smallPhoneViewport, phoneViewport]) {
  test(`the note of the delivery stands below the name of the total and above the new price at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const { slug } of await activeSchoolLabels()) {
      await page.goto(`/catalogo/${slug}`);
      const { final, name, note, reduction, words } = await totalBoxes(page);
      const above = final.y - words.y;
      const below = words.y + words.height - final.y - final.height;
      expect(Math.max(above, below), slug).toBeLessThanOrEqual(EDGE_IN_PIXELS);
      const difference = final.x + final.width - reduction.x - reduction.width;
      expect(Math.abs(difference), slug).toBeLessThanOrEqual(EDGE_IN_PIXELS);
      expect(reduction.y, slug).toBeLessThan(name.y + name.height);
      expect(note.x, slug).toBe(name.x);
      expect(note.y, slug).toBeGreaterThanOrEqual(name.y + name.height);
      for (const part of [note, reduction]) {
        expect(part.y + part.height, slug).toBeLessThanOrEqual(final.y + EDGE_IN_PIXELS);
      }
    }
  });
}

test('the details of a label leave the prices to the choices', async ({ page }) => {
  await page.goto('/catalogo/cartela-avulsa-mista');
  await expect(page.locator('[data-part="included-sizes"]')).not.toContainText('R$');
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

async function totalBoxes(page: Page): Promise<TotalBoxes> {
  const total = page.locator('[data-part="order-total"]');
  return {
    final: await boxOf(total.locator('[data-part="chosen-total"]')),
    name: await boxOf(total.getByText(copy.text.orderTotalLabel, { exact: true })),
    note: await boxOf(total.getByText(copy.text.orderTotalNote)),
    reduction: await boxOf(total.locator('[data-part="order-total-reduction"]')),
    words: await boxOf(total.getByText(copy.text.priceForOnlyWords)),
  };
}

type Strike = { digits: string; layer: string; strike: string };
type TotalBoxes = { final: Box; name: Box; note: Box; reduction: Box; words: Box };

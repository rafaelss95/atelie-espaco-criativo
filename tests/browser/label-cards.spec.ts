import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { desktopViewport } from '#tests/browser/helpers/viewports';

const BAND_SHARE = 0.95;
const EDGE_IN_PIXELS = 2;
const WIDE_SHARE = 0.85;
const computerViewports = [
  { height: 900, width: 1000 },
  { height: 900, width: 1366 },
  { height: 900, width: 1600 },
];
const phoneViewports = [
  { height: 900, width: 320 },
  { height: 900, width: 390 },
  { height: 900, width: 430 },
];

for (const viewport of computerViewports) {
  test(`the cards of a row share one size at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const cards = page.getByRole('main').locator('[data-part="school-label-link"]');
    const mixed = cards.filter({ hasText: 'Cartela avulsa mista' });
    const sticker = cards.filter({ hasText: copy.text.labelStickersPill });
    await expectSameRow(mixed, cards.filter({ hasText: 'Coleção Aluninhos' }));
    await expectSameRow(mixed, cards.filter({ hasText: /Cartela avulsa(?! mista)/u }));
    await expectSameRow(sticker, cards.filter({ hasText: /^\s*Chaveiro/u }));
  });
}

for (const viewport of phoneViewports) {
  test(`a card alone fills its row at ${String(viewport.width)} pixels`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const card = page
      .getByRole('main')
      .locator('[data-part="school-label-link"]')
      .filter({ hasText: copy.text.labelStickersPill });
    const picture = await boxOf(card.locator('[data-part="school-label-picture"]'));
    const price = await boxOf(card.locator('[data-part="label-price"]'));
    const { width: cardWidth } = await boxOf(card);
    expect(picture.x + picture.width).toBeLessThanOrEqual(price.x);
    expect(cardWidth).toBeGreaterThan(viewport.width * WIDE_SHARE);
  });
}

test('the band of a card and its border are one color', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto('/');
  const cards = page.getByRole('main').locator('[data-part="school-label-link"]');
  await expect(cards).not.toHaveCount(0);
  for (const card of await cards.all()) {
    const { background, border } = await card.evaluate(readColors);
    expect(background).toBe(border);
    const name = await boxOf(card.locator('strong').first());
    const picture = await boxOf(card.locator('[data-part="school-label-picture"]'));
    const { width: cardWidth } = await boxOf(card);
    expect(name.width).toBeGreaterThan(cardWidth * BAND_SHARE);
    expect(name.y + name.height).toBeLessThanOrEqual(picture.y + EDGE_IN_PIXELS);
  }
});

async function expectSameRow(one: Locator, other: Locator): Promise<void> {
  await expect(async () => {
    const oneBox = await boxOf(one);
    const otherBox = await boxOf(other);
    for (const side of ['height', 'width', 'y'] as const) {
      expect(Math.abs(oneBox[side] - otherBox[side])).toBeLessThan(EDGE_IN_PIXELS);
    }
    const onePrice = await boxOf(one.locator('[data-part="label-price"]'));
    const otherPrice = await boxOf(other.locator('[data-part="label-price"]'));
    expect(Math.abs(onePrice.y - otherPrice.y)).toBeLessThan(EDGE_IN_PIXELS);
  }).toPass();
}

function readColors(element: Element): CardColors {
  const { backgroundColor, borderTopColor } = getComputedStyle(element);
  return { background: backgroundColor, border: borderTopColor };
}

type CardColors = { background: string; border: string };

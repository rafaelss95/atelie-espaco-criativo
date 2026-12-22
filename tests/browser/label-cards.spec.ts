import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';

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

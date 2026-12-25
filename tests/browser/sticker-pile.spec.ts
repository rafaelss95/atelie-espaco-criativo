import { expect, test } from '@playwright/test';
import { boxesOf, boxOf } from '#tests/browser/helpers/boxes';
import { desktopViewport, phoneViewport, tabletViewport } from '#tests/browser/helpers/viewports';

const PAGE_PATH = '/catalogo/adesivo-de-vinil';
const PILE = '[data-part="sticker-pile"]';
const amounts = [
  { count: 2, name: '2 unidades' },
  { count: 5, name: '5 unidades' },
] as const;

test('each amount of stickers shows as many stickers in its card on a wide screen @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(PAGE_PATH);
  const cards = page.locator('[data-part="choice-face"]');
  await expect(cards).toHaveCount(amounts.length);
  for (const [index, { count, name }] of amounts.entries()) {
    const face = cards.nth(index);
    const stickers = await boxesOf(face.locator(`${PILE} img`));
    const card = await boxOf(face);
    const title = await boxOf(face.getByText(name));
    expect(stickers).toHaveLength(count);
    for (const sticker of stickers) {
      expect(sticker.x).toBeGreaterThan(card.x);
      expect(sticker.x + sticker.width).toBeLessThan(card.x + card.width);
      expect(sticker.y).toBeGreaterThan(card.y);
      expect(sticker.y + sticker.height).toBeLessThanOrEqual(title.y);
    }
  }
});

for (const viewport of [tabletViewport, phoneViewport]) {
  test(`the amounts have only words at ${String(viewport.width)} pixels and bring no drawing @no-tablet`, async ({
    page,
  }) => {
    const drawings: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('sticker-with-words')) {
        drawings.push(request.url());
      }
    });
    await page.setViewportSize(viewport);
    await page.goto(PAGE_PATH);
    await page.locator('[data-part="choice-cards"]').scrollIntoViewIfNeeded();
    await expect(page.locator('[data-part="label-extra"]').getByRole('img')).toBeVisible();
    await expect(page.locator(PILE).filter({ visible: true })).toHaveCount(0);
    expect(drawings).toEqual([]);
  });
}

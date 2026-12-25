import type { Page, ViewportSize } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy, labelExtraPrice } from '#source/copy';
import { boxOf, centerOf } from '#tests/browser/helpers/boxes';
import { openLabelExtra } from '#tests/browser/helpers/label-extra';
import { desktopViewport, laptopViewport, tabletViewport } from '#tests/browser/helpers/viewports';

const KEYCHAIN_PATH = '/catalogo/chaveiro';
const KIT_PATH = '/catalogo/kit-basico';
const MIDDLE_IN_PIXELS = 2;
const SHEET_PATH = '/catalogo/cartela-avulsa';
const STICKER_PATH = '/catalogo/adesivo-de-vinil';
const WIDER_SHARE = 1.25;

for (const viewport of [desktopViewport, laptopViewport, tabletViewport]) {
  test(`the extra looks the same in every item at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const path of [KIT_PATH, SHEET_PATH, KEYCHAIN_PATH, STICKER_PATH]) {
      const extra = await openLabelExtra(page, viewport, path);
      const card = await boxOf(extra);
      const name = await boxOf(extra.getByText(copy.text.labelExtraAdd));
      const price = await boxOf(extra.getByText(labelExtraPrice('R$ 28,00')));
      const box = await boxOf(extra.locator('[data-part="label-extra-box"]'));
      const labelsBox = await boxOf(extra.getByRole('img'));
      expect(name.x + name.width, path).toBeLessThan(price.x);
      expect(price.x + price.width, path).toBeLessThan(box.x);
      for (const part of [name, price]) {
        expect(Math.abs(centerOf(part).top - centerOf(box).top), path).toBeLessThan(
          MIDDLE_IN_PIXELS,
        );
      }
      expect(box.y + box.height, path).toBeLessThan(labelsBox.y);
      expect(labelsBox.x + labelsBox.width, path).toBeCloseTo(card.x + card.width, 0);
      expect(labelsBox.y + labelsBox.height, path).toBeCloseTo(card.y + card.height, 0);
    }
  });

  test(`the box of the extra has the same room around it in every item at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    const { above, below, beside } = await boxRoom(page, viewport, SHEET_PATH);
    for (const path of [KIT_PATH, KEYCHAIN_PATH, STICKER_PATH]) {
      const room = await boxRoom(page, viewport, path);
      expect(room.above, path).toBeCloseTo(above, 0);
      expect(room.below, path).toBeCloseTo(below, 0);
      expect(room.beside, path).toBeCloseTo(beside, 0);
    }
  });

  test(`the words of the extra stand in the middle of its labels at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    for (const path of [KEYCHAIN_PATH, STICKER_PATH]) {
      const extra = await openLabelExtra(page, viewport, path);
      const detail = await boxOf(extra.getByText(copy.text.labelExtraDetail));
      const labelsBox = await boxOf(extra.getByRole('img'));
      expect(Math.abs(centerOf(detail).top - centerOf(labelsBox).top), path).toBeLessThan(
        MIDDLE_IN_PIXELS,
      );
    }
  });
}

test('the labels of the extra are wider where the extra has the whole column @no-tablet', async ({
  page,
}) => {
  const besideTotal = await openLabelExtra(page, desktopViewport, SHEET_PATH);
  const { width: narrowWidth } = await boxOf(besideTotal.getByRole('img'));
  for (const path of [KEYCHAIN_PATH, STICKER_PATH]) {
    const extra = await openLabelExtra(page, desktopViewport, path);
    const { width } = await boxOf(extra.getByRole('img'));
    expect(width, path).toBeGreaterThan(narrowWidth * WIDER_SHARE);
  }
});

async function boxRoom(page: Page, viewport: ViewportSize, path: string): Promise<BoxRoom> {
  const extra = await openLabelExtra(page, viewport, path);
  const card = await boxOf(extra);
  const box = await boxOf(extra.locator('[data-part="label-extra-box"]'));
  const labelsBox = await boxOf(extra.getByRole('img'));
  return {
    above: box.y - card.y,
    below: labelsBox.y - box.y - box.height,
    beside: card.x + card.width - box.x - box.width,
  };
}

type BoxRoom = { above: number; below: number; beside: number };

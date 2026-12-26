import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { settle } from '#tests/browser/helpers/motion';
import { desktopViewport, phoneViewport } from '#tests/browser/helpers/viewports';

const CHOSEN = 'matrix(1, 0, 0, 1, 0, 0)';
const FEWEST_STICKERS = 2;
const MARK = '[data-part="option-mark"]';
const MOST_STICKERS = 5;
const SHEET_PATH = '/catalogo/cartela-avulsa';
const STICKER_PATH = '/catalogo/adesivo-de-vinil';
const gestures = [
  { from: '8 etiquetas', motion: 'option-content-skip', part: MARK, to: '40 etiquetas' },
  { from: '8 etiquetas', motion: 'option-content-jump', part: MARK, to: '20 etiquetas' },
  { from: '40 etiquetas', motion: 'option-content-slam', part: MARK, to: '8 etiquetas' },
  {
    from: 'Vinil lavável',
    motion: 'radio-gesture-layer-gloss',
    part: '[data-layer="gloss"]',
    to: 'Papel fotográfico',
  },
  {
    from: 'Papel fotográfico',
    motion: 'radio-gesture-layer-pour',
    part: '[data-layer="water"]',
    to: 'Vinil lavável',
  },
];
const sizes = ['8 etiquetas', '40 etiquetas', '20 etiquetas'];

for (const { from, motion, part, to } of gestures) {
  test(`${to} makes its own gesture when a person picks it @safari`, async ({ page }) => {
    await page.goto(SHEET_PATH);
    await cardOf(page, from).click();
    await expect(cardOf(page, to).locator(part)).toHaveCSS('animation-name', 'none');
    await cardOf(page, to).click();
    await expect(cardOf(page, to).locator(part)).toHaveCSS('animation-name', motion);
    await expect(cardOf(page, from).locator('[data-part="radio-button-check"]')).not.toHaveCSS(
      'transform',
      CHOSEN,
    );
  });
}

for (const { motion, part, viewport } of [
  { motion: 'sticker-pile-stick', part: '[data-part="sticker-place"]', viewport: desktopViewport },
  { motion: 'radio-gesture-layer-stick', part: '[data-layer^="sticker"]', viewport: phoneViewport },
]) {
  test(`the stickers of an amount stick one by one at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(STICKER_PATH);
    for (const count of [MOST_STICKERS, FEWEST_STICKERS]) {
      const stickers = cardOf(page, `${String(count)} unidades`).locator(part);
      await expect(stickers).toHaveCount(count);
      await expect(stickers.first()).toHaveCSS('animation-name', 'none');
      await cardOf(page, `${String(count)} unidades`).click();
      await expect(stickers.last()).toHaveCSS('animation-name', motion);
      const delays = await stickers.evaluateAll((parts) =>
        parts.map((element) => {
          const [glue] = element.getAnimations();
          return glue?.effect?.getTiming().delay ?? 0;
        }),
      );
      expect(delays).toStrictEqual(delays.toSorted((one, other) => one - other));
      expect(new Set(delays).size).toBe(count);
    }
  });
}

test('the cards rest until a person changes a choice', async ({ page }) => {
  await page.goto(SHEET_PATH);
  await expect(cardOf(page, 'Papel fotográfico').getByRole('radio')).toBeChecked();
  await expect(cardOf(page, 'Papel fotográfico')).toHaveCSS('animation-name', 'none');
  await expect(cardOf(page, '40 etiquetas').locator(MARK)).toHaveCSS('animation-name', 'none');
});

test('only the chosen card keeps a frame and a check @safari', async ({ page }) => {
  await page.goto(SHEET_PATH);
  const group = page.getByRole('group', { exact: true, name: copy.text.schoolLabelSizeLabel });
  for (const chosen of sizes) {
    await cardOf(page, chosen).click();
    await settle(group);
    for (const size of sizes) {
      const card = cardOf(page, size);
      const isChosen = size === chosen;
      await expect(card.getByRole('radio')).toBeChecked({ checked: isChosen });
      await expect(card.locator('[data-part="radio-button-frame"]')).toHaveCSS(
        'opacity',
        isChosen ? '1' : '0',
      );
    }
  }
});

test('the frame changes card with no gesture for who asks for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(SHEET_PATH);
  await cardOf(page, 'Vinil lavável').click();
  await cardOf(page, '8 etiquetas').click();
  for (const card of [cardOf(page, 'Vinil lavável'), cardOf(page, '8 etiquetas')]) {
    await expect(card.locator('[data-part="radio-button-frame"]')).toHaveCSS('opacity', '1');
    expect(await card.evaluate(countMotions)).toBe(0);
  }
});

function cardOf(page: Page, name: string): Locator {
  return page.locator('[data-part="radio-button"]').filter({ hasText: name });
}

function countMotions(card: Element): number {
  return card.getAnimations({ subtree: true }).length;
}

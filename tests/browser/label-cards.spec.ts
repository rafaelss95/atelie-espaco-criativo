import type { Locator, Page, ViewportSize } from '@playwright/test';
import { expect, test } from '@playwright/test';
import type { Box } from '#tests/browser/helpers/boxes';
import { copy } from '#source/copy';
import { boxesOf, boxOf, expectAsWideAsPage } from '#tests/browser/helpers/boxes';
import { expectNoteInCorner } from '#tests/browser/helpers/picture-note';
import { desktopViewport } from '#tests/browser/helpers/viewports';

const BAND_SHARE = 0.95;
const EDGE_IN_PIXELS = 2;
const LINE_IN_PIXELS = 2;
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
    const sticker = cards.filter({ hasText: 'Adesivo vinil' });
    await expectSameRow(mixed, cards.filter({ hasText: /Cartela avulsa(?! mista)/u }));
    await expectSameRow(sticker, cards.filter({ hasText: /^\s*Chaveiro/u }));
  });

  test(`the sheets are as large as the single labels at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    const cards = await openCards(page, viewport);
    const sheet = await boxOf(cards.filter({ hasText: 'Cartela avulsa mista' }));
    const sticker = await boxOf(cards.filter({ hasText: 'Adesivo vinil' }));
    expect(Math.abs(sheet.width - sticker.width)).toBeLessThan(EDGE_IN_PIXELS);
    expect(Math.abs(sheet.height - sticker.height)).toBeLessThan(EDGE_IN_PIXELS);
  });
}

for (const viewport of [phoneViewports, computerViewports].flat()) {
  test(`the call for the extra has a row of its own below the products at ${String(
    viewport.width,
  )} pixels`, async ({ page }) => {
    const cards = await openCards(page, viewport);
    const call = page.locator('[data-part="label-extra-call"]');
    const { y: top } = await boxOf(call);
    for (const card of await boxesOf(cards)) {
      expect(top).toBeGreaterThan(card.y + card.height);
    }
    await expectAsWideAsPage(call, call);
  });
}

for (const viewport of phoneViewports) {
  test(`a card alone fills its row at ${String(viewport.width)} pixels`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const card = page
      .getByRole('main')
      .locator('[data-part="school-label-link"]')
      .filter({ hasText: 'Adesivo vinil' });
    const picture = await boxOf(card.locator('[data-part="school-label-picture"]'));
    const price = await boxOf(card.locator('[data-part="label-price"]'));
    const { width: cardWidth } = await boxOf(card);
    expect(picture.x + picture.width).toBeLessThanOrEqual(price.x);
    expect(cardWidth).toBeGreaterThan(viewport.width * WIDE_SHARE);
  });
}

for (const viewport of [...phoneViewports, desktopViewport]) {
  test(`the note of a cutout stays below it at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    const cards = await openCards(page, viewport);
    const cutouts = cards.filter({ has: page.locator('[data-cutout]') });
    await expect(cutouts).not.toHaveCount(0);
    for (const card of await cutouts.all()) {
      const { note, picture } = await noteOf(card);
      expect(picture.y + picture.height).toBeLessThanOrEqual(note.y);
    }
  });

  test(`a line in the color of the card splits a cutout from its text at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    const cards = await openCards(page, viewport);
    const cutouts = cards.filter({ has: page.locator('[data-cutout]') });
    for (const card of await cutouts.all()) {
      const picture = await boxOf(card.locator('[data-cutout]').first());
      const text = await boxOf(card.locator('[data-part="label-copy"]'));
      expect(Math.round(text.x - picture.x - picture.width)).toBe(LINE_IN_PIXELS);
    }
  });

  test(`the note of a card sits in the corner of its picture at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    const cards = await openCards(page, viewport);
    for (const card of await cards.all()) {
      const { note, picture } = await noteOf(card);
      expect(note.x).toBeGreaterThanOrEqual(picture.x);
      await expectNoteInCorner(card.locator('[data-part="picture-note"]'));
    }
  });
}

test('the picture of every card on the home page carries the note', async ({ page }) => {
  const cards = await openCards(page, desktopViewport);
  for (const card of await cards.all()) {
    await expect(card.locator('[data-part="picture-note"]')).toHaveText(
      copy.text.illustrativePictureLabel,
    );
  }
});

test('the band of a card and its border are one color', async ({ page }) => {
  const cards = await openCards(page, desktopViewport);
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

async function noteOf(card: Locator): Promise<CardNote> {
  return {
    note: await boxOf(card.locator('[data-part="picture-note"]')),
    picture: await boxOf(card.locator('[data-part="school-label-picture"]')),
  };
}

async function openCards(page: Page, viewport: ViewportSize): Promise<Locator> {
  await page.setViewportSize(viewport);
  await page.goto('/');
  const cards = page.getByRole('main').locator('[data-part="school-label-link"]');
  await expect(cards).not.toHaveCount(0);
  return cards;
}

function readColors(element: Element): CardColors {
  const { backgroundColor, borderTopColor } = getComputedStyle(element);
  return { background: backgroundColor, border: borderTopColor };
}

type CardColors = { background: string; border: string };

type CardNote = { note: Box; picture: Box };

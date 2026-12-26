import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { holdPictures } from '#tests/browser/helpers/hold-pictures';
import { settlePage } from '#tests/browser/helpers/motion';
import { photoRatio, TALL_RATIO } from '#tests/browser/helpers/photo-ratio';
import { expectNoteInCorner } from '#tests/browser/helpers/picture-note';
import {
  desktopViewport,
  laptopViewport,
  narrowPhoneViewport,
  phoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';
import { expectWholeProduct, products } from '#tests/browser/helpers/whole-product';

const CARD_BORDERS_IN_PIXELS = 4;
const EDGE_IN_PIXELS = 1;
const MIDDLE_IN_PIXELS = 3;
const TALLEST_NOTES_IN_PIXELS = 130;
const labels = [
  { name: 'Kit Maternal', slug: 'kit-maternal' },
  { name: 'Adesivo vinil', slug: 'adesivo-de-vinil' },
  { name: 'Chaveiro', slug: 'chaveiro' },
  { name: 'Cartela avulsa', slug: 'cartela-avulsa' },
  { name: 'Cartela avulsa mista', slug: 'cartela-avulsa-mista' },
];
const kitSlugs = ['kit-maternal', 'kit-basico', 'kit-ideal', 'kit-completo'];
const sheetPaths = ['/catalogo/cartela-avulsa', '/catalogo/cartela-avulsa-mista'];

for (const { name, slug } of labels) {
  test(`the cards of ${slug} end together and its picture carries the note @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(desktopViewport);
    await page.goto(`/catalogo/${slug}`);
    await expect(noteOf(page)).toHaveText(copy.text.illustrativePictureLabel);
    const contents = await boxOf(page.locator('[data-part="label-contents"]'));
    const order = await boxOf(page.locator('[data-part="label-order-link"]'));
    const difference = contents.y + contents.height - order.y - order.height;
    expect(Math.abs(difference)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
  });

  for (const viewport of [desktopViewport, phoneViewport]) {
    test(`the picture of ${slug} opens at its final size at ${String(viewport.width)} pixels @no-tablet`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(`/catalogo/${slug}`);
      const allow = await holdPictures(page);
      await page.getByRole('button', { description: copy.text.enlargePictureLabel }).click();
      const dialog = page.getByRole('dialog', { exact: true, name });
      const frame = dialog.locator('[data-part="picture-frame"]');
      await settlePage(page);
      const { height: dialogHeight } = await boxOf(dialog);
      const { height: frameHeight } = await boxOf(frame);
      allow();
      await expect(frame).not.toHaveAttribute('data-loading');
      await expectHeight(dialog, dialogHeight);
      await expectHeight(frame, frameHeight);
      await expect(frame).toBeInViewport({ ratio: 1 });
      const { width: dialogWidth } = await boxOf(dialog.getByRole('img'));
      const { width: pageWidth } = await boxOf(
        page.locator('[data-part="school-label-picture"]').first(),
      );
      expect(dialogWidth).toBeGreaterThan(pageWidth);
    });
  }
}

for (const viewport of [desktopViewport, phoneViewport]) {
  test(`the note sits in the corner of the picture of every page at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const { slug } of labels) {
      await page.goto(`/catalogo/${slug}`);
      await expectNoteInCorner(noteOf(page));
    }
  });

  test(`the picture opens with no outline and Tab shows a whole one at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/catalogo/kit-basico');
    await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
    await page.getByRole('button', { description: copy.text.enlargePictureLabel }).press('Enter');
    const dialog = page.getByRole('dialog');
    const close = dialog.getByRole('button', { name: copy.text.closeButton });
    await expect(dialog).toBeFocused();
    await expect(dialog).toHaveCSS('outline-style', 'none');
    await expect(close).toHaveCSS('outline-style', 'none');
    await close.focus();
    await expect(close).toHaveCSS('outline-style', 'solid');
    expect(await close.evaluate(outlineReach)).toBeLessThanOrEqual(0);
  });
}

for (const slug of kitSlugs) {
  test(`the tall photo of ${slug} fills its card down to the link on a wide screen @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(desktopViewport);
    await page.goto(`/catalogo/${slug}`);
    const card = await boxOf(page.locator('[data-part="label-contents"]'));
    const picture = page.locator('[data-part="school-label-picture"]').first();
    await expect.poll(() => photoRatio(picture)).toBeGreaterThan(TALL_RATIO);
    const { height, width } = await boxOf(picture);
    const uses = await boxOf(page.locator('[data-part="label-uses-button"]'));
    expect(card.height - height - uses.height).toBeLessThanOrEqual(CARD_BORDERS_IN_PIXELS);
    expect(card.width - width).toBeLessThanOrEqual(CARD_BORDERS_IN_PIXELS);
  });

  test(`a small laptop shows the whole photo of ${slug} @no-tablet`, async ({ page }) => {
    await page.setViewportSize(laptopViewport);
    await page.goto(`/catalogo/${slug}`);
    const picture = page.locator('[data-part="school-label-picture"]').first();
    const { height, width } = await boxOf(picture);
    await expect.poll(() => photoRatio(picture)).toBeCloseTo(height / width, 1);
  });
}

test('a pencil writes in the place of a picture that is still loading', async ({ page }) => {
  const allow = await holdPictures(page);
  await page.goto('/catalogo/kit-maternal', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { description: copy.text.enlargePictureLabel }).click();
  const frame = page.getByRole('dialog').locator('[data-part="picture-frame"]');
  await expect(frame).toHaveAttribute('data-loading');
  await expect(frame.getByText(copy.text.pictureLoading)).toBeVisible();
  allow();
  await expect(frame).not.toHaveAttribute('data-loading');
  await expect(frame.getByText(copy.text.pictureLoading)).toBeHidden();
});

for (const viewport of [desktopViewport, phoneViewport, tabletViewport]) {
  test(`the pictures of the two sheets share one size at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    const heights: number[] = [];
    for (const path of sheetPaths) {
      await page.goto(path);
      const picture = await boxOf(page.locator('[data-part="school-label-picture"]').first());
      heights.push(picture.height);
    }
    const [plainHeight = 0, mixedHeight = 0] = heights;
    expect(plainHeight).toBeGreaterThan(0);
    expect(Math.abs(plainHeight - mixedHeight)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
  });
}

for (const path of sheetPaths) {
  test(`the notice sits in the middle of the room below the link on ${path} @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(desktopViewport);
    await page.goto(path);
    const contents = page.locator('[data-part="label-contents"]');
    const card = await boxOf(contents);
    const notice = await boxOf(contents.locator('[data-part="sheet-notice"]'));
    const uses = await boxOf(contents.locator('[data-part="label-uses-button"]'));
    const above = notice.y - uses.y - uses.height;
    const below = card.y + card.height - notice.y - notice.height;
    expect(above).toBeGreaterThan(MIDDLE_IN_PIXELS);
    expect(Math.abs(above - below)).toBeLessThanOrEqual(MIDDLE_IN_PIXELS);
  });
}

test('the notice of a sheet has no card of its own and the notes keep their size @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const slug of ['cartela-avulsa', 'cartela-avulsa-mista', 'kit-maternal']) {
    await page.goto(`/catalogo/${slug}`);
    const notes = await boxOf(page.locator('[name="person-notes"]'));
    expect(notes.height).toBeLessThanOrEqual(TALLEST_NOTES_IN_PIXELS);
  }
  await page.goto('/catalogo/cartela-avulsa');
  const notice = page.locator('[data-part="sheet-notice"]').filter({ visible: true });
  await expect(notice).toHaveCSS('border-style', 'none');
  await expect(notice).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

for (const { area, slug } of products) {
  for (const viewport of [
    narrowPhoneViewport,
    phoneViewport,
    tabletViewport,
    laptopViewport,
    desktopViewport,
  ]) {
    test(`the page of ${slug} shows the whole product at ${String(viewport.width)} pixels @no-tablet`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(`/catalogo/${slug}`);
      await expectWholeProduct(page.locator('[data-part="label-contents"]'), area);
    });
  }
}

async function expectHeight(part: Locator, height: number): Promise<void> {
  const box = await boxOf(part);
  expect(Math.abs(box.height - height)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
}

function noteOf(page: Page): Locator {
  return page.locator('[data-part="picture-note"]').filter({ visible: true });
}

function outlineReach(element: Element): number {
  const { outlineOffset, outlineWidth } = getComputedStyle(element);
  return Number(outlineOffset.replace('px', '')) + Number(outlineWidth.replace('px', ''));
}

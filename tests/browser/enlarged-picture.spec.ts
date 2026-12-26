import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, centerOf } from '#tests/browser/helpers/boxes';
import { holdPictures } from '#tests/browser/helpers/hold-pictures';
import { choicesOf, openPhoto } from '#tests/browser/helpers/label-gallery';
import { settlePage, withoutMotion } from '#tests/browser/helpers/motion';
import { photoRatio, TALL_RATIO } from '#tests/browser/helpers/photo-ratio';
import { expectNoteInCorner } from '#tests/browser/helpers/picture-note';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  sidewaysPhoneViewport,
} from '#tests/browser/helpers/viewports';
import { products, shownArea } from '#tests/browser/helpers/whole-product';

const EDGE_IN_PIXELS = 1;
const HEAD_ROOM_IN_PIXELS = 16;
const MIDDLE_IN_PIXELS = 6;
const kits = [
  { name: 'Kit Básico', slug: 'kit-basico' },
  { name: 'Kit Completo', slug: 'kit-completo' },
  { name: 'Kit Ideal', slug: 'kit-ideal' },
  { name: 'Kit Maternal', slug: 'kit-maternal' },
];
const mixedSheet = { name: 'Cartela avulsa mista', slug: 'cartela-avulsa-mista' };
const labels = [
  ...kits,
  { name: 'Adesivo vinil', slug: 'adesivo-de-vinil' },
  { name: 'Cartela avulsa', slug: 'cartela-avulsa' },
  mixedSheet,
  { name: 'Chaveiro', slug: 'chaveiro' },
];

test.use(withoutMotion);

for (const label of labels) {
  test(`the picture of ${label.slug} fills a phone held upright @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(phoneViewport);
    const dialog = await openPicture(page, label);
    const { height, width } = await boxOf(dialog);
    expect({ height, width }).toStrictEqual(phoneViewport);
    await expect(dialog).toBeInViewport({ ratio: 1 });
    const head = await boxOf(dialog.getByRole('heading', { name: label.name }));
    const picture = await boxOf(pictureOf(dialog));
    const name = await boxOf(dialog.locator('[data-part="gallery-name"][data-current]'));
    const note = await boxOf(dialog.locator('[data-part="gallery-text"][data-current]'));
    expect(picture.x).toBeLessThanOrEqual(EDGE_IN_PIXELS);
    expect(picture.x + picture.width).toBeGreaterThanOrEqual(phoneViewport.width - EDGE_IN_PIXELS);
    const headEnd = Math.max(head.y + head.height, name.y + name.height);
    expect(picture.y - headEnd).toBeLessThanOrEqual(HEAD_ROOM_IN_PIXELS);
    expect(picture.height).toBeGreaterThan(picture.width * TALL_RATIO);
    expect(name.y + name.height).toBeLessThanOrEqual(picture.y);
    expect(note.y).toBeGreaterThanOrEqual(picture.y + picture.height);
  });

  test(`a computer shows the enlarged picture of ${label.slug} inside the screen @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(desktopViewport);
    await expectPictureInside(await openPicture(page, label));
  });
}

for (const label of [...kits, mixedSheet]) {
  test(`a phone on its side shows the enlarged picture of ${label.slug} inside the screen @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(sidewaysPhoneViewport);
    await expectPictureInside(await openPicture(page, label));
  });
}

for (const { area, name, slug } of products) {
  test(`a phone held upright opens the photo of ${slug} on the product @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(phoneViewport);
    const dialog = await openPicture(page, { name, slug });
    const product = await shownArea(pictureOf(dialog), area);
    const right = phoneViewport.width - product.right;
    expect(product.left).toBeGreaterThan(0);
    expect(right).toBeGreaterThan(0);
    expect(Math.abs(product.left - right)).toBeLessThanOrEqual(MIDDLE_IN_PIXELS);
  });
}

for (const kit of kits) {
  test(`a phone held upright shows the tall photo of ${kit.slug} @no-tablet`, async ({ page }) => {
    await page.setViewportSize(phoneViewport);
    const dialog = await openPicture(page, kit);
    expect(await photoRatio(pictureOf(dialog))).toBeGreaterThan(TALL_RATIO);
  });
}

for (const viewport of [desktopViewport, phoneViewport, sidewaysPhoneViewport]) {
  test(`the note sits in the corner of an enlarged picture at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const label of labels) {
      const dialog = await openPicture(page, label);
      await expectNoteInCorner(dialog.locator('[data-part="picture-note"]'));
    }
  });
}

test('the title, the close button, and the note stay on the screen of a narrow phone @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(narrowPhoneViewport);
  const dialog = await openPicture(page, mixedSheet);
  for (const part of [
    dialog.getByRole('heading', { name: mixedSheet.name }),
    dialog.getByRole('button', { name: copy.text.closeButton }),
    dialog.getByText(copy.text.illustrativePictureLabel),
  ]) {
    await expect(part).toBeInViewport({ ratio: 1 });
  }
});

test('a pencil writes in the middle of the frame while the picture loads @safari', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/catalogo/kit-basico');
  await holdPictures(page);
  const gallery = await openPhoto(page);
  await choicesOf(gallery).last().click();
  const frame = gallery.locator('[data-part="gallery-frame"]');
  await expect(frame).toHaveAttribute('data-loading');
  await settlePage(page);
  const loading = frame.getByRole('status');
  await expect(loading).toContainText(copy.text.pictureLoading);
  const words = centerOf(await boxOf(loading));
  const middle = centerOf(await boxOf(frame));
  expect(Math.abs(words.left - middle.left)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
  expect(Math.abs(words.top - middle.top)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
});

async function expectPictureInside(dialog: Locator): Promise<void> {
  await expect(pictureOf(dialog)).toBeInViewport({ ratio: 0.99 });
  const { width } = await boxOf(dialog);
  expect(width).toBeLessThan(dialog.page().viewportSize()?.width ?? 0);
}

async function openPicture(page: Page, { name, slug }: Label): Promise<Locator> {
  await page.goto(`/catalogo/${slug}`);
  await openPhoto(page);
  const dialog = page.getByRole('dialog', { exact: true, name });
  await expect(dialog.locator('[data-part="gallery-frame"]')).not.toHaveAttribute('data-loading');
  await settlePage(page);
  return dialog;
}

function pictureOf(dialog: Locator): Locator {
  return dialog.locator('[data-part="gallery-frame"] [data-part="school-label-picture"]');
}

type Label = { name: string; slug: string };

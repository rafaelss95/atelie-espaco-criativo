import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, centerOf } from '#tests/browser/helpers/boxes';
import { holdPictures } from '#tests/browser/helpers/hold-pictures';
import { settlePage } from '#tests/browser/helpers/motion';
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

for (const label of labels) {
  test(`the picture of ${label.slug} fills a phone held upright @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(phoneViewport);
    const overlay = await openPicture(page, label);
    const { height, width } = await boxOf(overlay);
    expect({ height, width }).toStrictEqual(phoneViewport);
    await expect(overlay).toBeInViewport({ ratio: 1 });
    const head = await boxOf(overlay.getByRole('heading', { name: label.name }));
    const picture = await boxOf(overlay.getByRole('img'));
    const bottom = picture.y + picture.height;
    const right = picture.x + picture.width;
    expect(picture.x).toBeLessThanOrEqual(EDGE_IN_PIXELS);
    expect(right).toBeGreaterThanOrEqual(phoneViewport.width - EDGE_IN_PIXELS);
    expect(picture.y - head.y - head.height).toBeLessThanOrEqual(HEAD_ROOM_IN_PIXELS);
    expect(Math.abs(bottom - phoneViewport.height)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
  });

  test(`a computer shows the whole picture of ${label.slug} @no-tablet`, async ({ page }) => {
    await page.setViewportSize(desktopViewport);
    await expectWholePicture(await openPicture(page, label));
  });
}

for (const label of [...kits, mixedSheet]) {
  test(`a phone on its side shows the whole picture of ${label.slug} @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(sidewaysPhoneViewport);
    await expectWholePicture(await openPicture(page, label));
  });
}

for (const { area, name, slug } of products) {
  test(`a phone held upright opens the photo of ${slug} on the product @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(phoneViewport);
    const overlay = await openPicture(page, { name, slug });
    const product = await shownArea(overlay.getByRole('img'), area);
    const right = phoneViewport.width - product.right;
    expect(product.left).toBeGreaterThan(0);
    expect(right).toBeGreaterThan(0);
    expect(Math.abs(product.left - right)).toBeLessThanOrEqual(MIDDLE_IN_PIXELS);
  });
}

for (const kit of kits) {
  test(`a phone held upright shows the tall photo of ${kit.slug} @no-tablet`, async ({ page }) => {
    await page.setViewportSize(phoneViewport);
    const overlay = await openPicture(page, kit);
    expect(await photoRatio(overlay.getByRole('img'))).toBeGreaterThan(TALL_RATIO);
  });
}

for (const viewport of [desktopViewport, phoneViewport, sidewaysPhoneViewport]) {
  test(`the note sits in the corner of an enlarged picture at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const label of labels) {
      const overlay = await openPicture(page, label);
      await expectNoteInCorner(overlay.locator('[data-part="picture-note"]'));
    }
  });
}

test('the title, the close button, and the note stay on the screen of a narrow phone @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(narrowPhoneViewport);
  const overlay = await openPicture(page, mixedSheet);
  for (const part of [
    overlay.getByRole('heading', { name: mixedSheet.name }),
    overlay.getByRole('button', { name: copy.text.closeButton }),
    overlay.getByText(copy.text.illustrativePictureLabel),
  ]) {
    await expect(part).toBeInViewport({ ratio: 1 });
  }
});

test('a picture wider than the phone shows both of its ends @mouse', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  const overlay = await openPicture(page, mixedSheet);
  const picture = overlay.getByRole('img');
  const { width } = await boxOf(picture);
  await overlay.locator('[data-part="picture-view"]').hover();
  await page.mouse.wheel(-width, 0);
  await expect.poll(() => leftEdge(picture)).toBe(0);
  await page.mouse.wheel(width, 0);
  await expect.poll(() => leftEdge(picture)).toBe(Math.round(phoneViewport.width - width));
});

test('the keyboard moves a picture wider than the phone and a ring shows it @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(phoneViewport);
  const overlay = await openPicture(page, mixedSheet);
  const picture = overlay.getByRole('img');
  const start = await leftEdge(picture);
  await page.keyboard.press('Tab');
  await expect(overlay.getByRole('button', { name: copy.text.closeButton })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(overlay.locator('[data-part="picture-view"]')).toBeFocused();
  expect(await overlay.locator('[data-part="picture-frame"]').evaluate(ringStyle)).toBe('solid');
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => leftEdge(picture)).toBeLessThan(start);
});

test('a pencil writes in the middle of the frame while the picture loads @safari', async ({
  page,
}) => {
  await page.goto('/catalogo/kit-basico');
  await holdPictures(page);
  await page.getByRole('button', { description: copy.text.enlargePictureLabel }).click();
  const frame = page.getByRole('dialog').locator('[data-part="picture-frame"]');
  await expect(frame).toHaveAttribute('data-loading');
  await settlePage(page);
  const loading = frame.getByRole('status');
  await expect(loading).toContainText(copy.text.pictureLoading);
  const words = centerOf(await boxOf(loading));
  const middle = centerOf(await boxOf(frame));
  expect(Math.abs(words.left - middle.left)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
  expect(Math.abs(words.top - middle.top)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
});

async function expectWholePicture(overlay: Locator): Promise<void> {
  await expect(overlay.getByRole('img')).toBeInViewport({ ratio: 1 });
  const { width } = await boxOf(overlay);
  expect(width).toBeLessThan(overlay.page().viewportSize()?.width ?? 0);
}

async function leftEdge(picture: Locator): Promise<number> {
  const box = await boxOf(picture);
  return Math.round(box.x);
}

async function openPicture(page: Page, { name, slug }: Label): Promise<Locator> {
  await page.goto(`/catalogo/${slug}`);
  await page.getByRole('button', { description: copy.text.enlargePictureLabel }).click();
  const overlay = page.getByRole('dialog', { exact: true, name });
  await expect(overlay.locator('[data-part="picture-frame"]')).not.toHaveAttribute('data-loading');
  await settlePage(page);
  return overlay;
}

function ringStyle(frame: Element): string {
  return getComputedStyle(frame, '::after').outlineStyle;
}

type Label = { name: string; slug: string };

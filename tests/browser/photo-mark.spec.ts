import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { boxOf, centerOf } from '#tests/browser/helpers/boxes';
import { styleOf } from '#tests/browser/helpers/colors';
import {
  galleryItems,
  openGalleryWithoutMotion,
  openPhoto,
  shownSlide,
  visitPhotos,
} from '#tests/browser/helpers/label-gallery';
import { fillOrder } from '#tests/browser/helpers/order-fields';
import { desktopViewport, phoneViewport, sizeName } from '#tests/browser/helpers/viewports';

const ADDRESS_PATTERN = /^url\("(?<address>.+)"\)$/u;
const order = { name: 'Ana', schoolClass: '2º B' };
const singleLabelPaths = ['/catalogo/adesivo-de-vinil', '/catalogo/chaveiro'];

for (const viewport of [desktopViewport, phoneViewport]) {
  for (const { path, views } of galleryItems) {
    test(`every photo of ${path} carries the whole mark of the shop at ${sizeName(viewport)} @safari @no-tablet`, async ({
      page,
    }) => {
      const gallery = await openGalleryWithoutMotion(page, path, viewport);
      await visitPhotos(gallery, views, () => expectWholeMark(gallery));
      const enlarged = await openPhoto(page);
      await visitPhotos(enlarged, views, () => expectWholeMark(enlarged));
    });
  }

  for (const path of singleLabelPaths) {
    test(`the mark crosses the label of ${path} above the name at ${sizeName(viewport)} @safari @no-tablet`, async ({
      page,
    }) => {
      const gallery = await openGalleryWithoutMotion(page, path, viewport);
      await fillOrder(page, order);
      await expectMarkAboveName(gallery);
      await expectMarkAboveName(await openPhoto(page));
    });
  }
}

async function drawingWidth(mark: Locator): Promise<number> {
  const address = ADDRESS_PATTERN.exec(await styleOf(mark, 'background-image'))?.groups?.address;
  return mark.evaluate(readDrawingWidth, address ?? '');
}

async function expectMarkAboveName(gallery: Locator): Promise<void> {
  const slide = shownSlide(gallery);
  await expect(slide.locator('[data-part="lettered-picture"]')).toHaveAttribute('data-shown');
  const mark = centerOf(await boxOf(markOf(gallery)));
  const words = await boxOf(slide.locator('[data-part="lettering-place"]'));
  expect(mark.top).toBeLessThan(words.y);
  expect(mark.top).toBeGreaterThan(words.y - words.height);
  expect(mark.left).toBeGreaterThan(words.x);
  expect(mark.left).toBeLessThan(words.x + words.width);
}

async function expectWholeMark(gallery: Locator): Promise<void> {
  const mark = markOf(gallery);
  expect(await drawingWidth(mark)).toBeGreaterThan(0);
  const box = await boxOf(mark);
  const frame = await boxOf(gallery.locator('[data-part="gallery-frame"]'));
  expect(box.x).toBeGreaterThan(frame.x);
  expect(box.x + box.width).toBeLessThan(frame.x + frame.width);
  expect(box.y).toBeGreaterThan(frame.y);
  expect(box.y + box.height).toBeLessThan(frame.y + frame.height);
}

function markOf(gallery: Locator): Locator {
  return shownSlide(gallery).locator('[data-part="photo-mark"]');
}

async function readDrawingWidth(_mark: Element, address: string): Promise<number> {
  const drawing = new Image();
  drawing.src = address;
  await drawing.decode();
  return drawing.naturalWidth;
}

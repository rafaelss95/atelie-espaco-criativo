import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import type { NamedBox } from '#tests/browser/helpers/boxes';
import { copy } from '#source/copy';
import { boxesOf, overlappingPairs } from '#tests/browser/helpers/boxes';
import {
  choicesOf,
  dialogGallery,
  expectPhoto,
  galleryViewports,
  kitViews,
  openGalleryWithoutMotion,
  pageGallery,
  visitPhotos,
} from '#tests/browser/helpers/item-gallery';
import { laptopViewport, sizeName, tabletViewport } from '#tests/browser/helpers/viewports';

const KIT_PATH = '/catalogo/kit-basico';
const coveringParts = [
  'gallery-arrow',
  'gallery-caption',
  'gallery-count',
  'gallery-enlarge',
  'picture-note',
];

test('the button in the corner opens the photo that is on the page @safari', async ({ page }) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await choicesOf(gallery).nth(kitViews.indexOf('medias')).click();
  await expectPhoto(gallery, 'medias');
  await enlargeButton(gallery).click();
  await expectPhoto(dialogGallery(page), 'medias');
  await page.getByRole('button', { name: copy.text.closeButton }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expectPhoto(gallery, 'medias');
});

test('the button in the corner says what it does under a mouse @mouse', async ({ page }) => {
  await page.goto(KIT_PATH);
  await enlargeButton(pageGallery(page)).hover();
  await expect(page.locator('[data-part="tooltip"]')).toHaveText(copy.text.enlargePhoto);
});

for (const viewport of [...galleryViewports, laptopViewport, tabletViewport]) {
  test(`nothing over a photo covers another thing on a screen of ${sizeName(viewport)} @safari @no-tablet`, async ({
    page,
  }) => {
    const gallery = await openGalleryWithoutMotion(page, KIT_PATH, viewport);
    await visitPhotos(gallery, kitViews, async () => {
      const boxes = await Promise.all(coveringParts.map((name) => namedBoxesOf(gallery, name)));
      expect(overlappingPairs(boxes.flat())).toStrictEqual([]);
    });
  });
}

function enlargeButton(gallery: Locator): Locator {
  return gallery.getByRole('button', { description: copy.text.enlargePhoto });
}

async function namedBoxesOf(gallery: Locator, name: string): Promise<NamedBox[]> {
  const boxes = await boxesOf(gallery.locator(`[data-part="${name}"]`));
  return boxes.map((box) => ({ box, name }));
}

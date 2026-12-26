import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, horizontalOverflow } from '#tests/browser/helpers/boxes';
import {
  choicesOf,
  expectPhoto,
  expectSteadyLoading,
  expectWholeLabels,
  galleryItems,
  galleryViewports,
  hiddenRoom,
  kitViews,
  openGalleryWithoutMotion,
  openPhoto,
  visitPhotos,
} from '#tests/browser/helpers/label-gallery';
import { lineCounts } from '#tests/browser/helpers/lines';
import { settlePage } from '#tests/browser/helpers/motion';
import { crowdedOrder, fillOrder } from '#tests/browser/helpers/order-fields';
import { expectNoteInCorner } from '#tests/browser/helpers/picture-note';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  sidewaysPhoneViewport,
  sizeName,
} from '#tests/browser/helpers/viewports';

const KIT_PATH = '/catalogo/kit-basico';
const orders = [
  { name: '', schoolClass: '', theme: '' },
  { name: 'Ana', schoolClass: '2º B', theme: 'Sereia' },
  { name: 'Ana', schoolClass: '2º B', theme: 'Patrulha Canina' },
  crowdedOrder,
];

for (const viewport of galleryViewports) {
  test(`the enlarged photos keep one height without scrolling on a screen of ${sizeName(viewport)} @safari @no-tablet`, async ({
    page,
  }) => {
    await openGalleryWithoutMotion(page, KIT_PATH, viewport);
    const dialog = page.getByRole('dialog');
    const heights = new Set<number>();
    for (const order of orders) {
      await fillOrder(page, order);
      const gallery = await openPhoto(page);
      await settlePage(page);
      for (const index of kitViews.keys()) {
        await choicesOf(gallery).nth(index).click();
        const { height } = await boxOf(dialog);
        heights.add(Math.round(height));
        expect(await hiddenRoom(dialog)).toBeLessThanOrEqual(0);
      }
      await choicesOf(gallery).first().click();
      await page.keyboard.press('Escape');
      await expect(gallery).toBeHidden();
    }
    expect(heights.size).toBe(1);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
  });

  test(`every label of the enlarged photos is whole and free on a screen of ${sizeName(viewport)} @safari @no-tablet`, async ({
    page,
  }) => {
    for (const { path, views } of galleryItems) {
      await openGalleryWithoutMotion(page, path, viewport);
      await fillOrder(page, crowdedOrder);
      const gallery = await openPhoto(page);
      await visitPhotos(gallery, views, () => expectWholeLabels(gallery));
    }
  });
}

test('the keys pass the enlarged photos and stop at the ends', async ({ page }) => {
  await page.goto(KIT_PATH);
  const gallery = await openPhoto(page);
  await expectPhoto(gallery, '');
  await page.keyboard.press('ArrowLeft');
  await expectPhoto(gallery, '');
  for (const view of [...kitViews.slice(1), 'grandes']) {
    await page.keyboard.press('ArrowRight');
    await expectPhoto(gallery, view);
  }
  await page.keyboard.press('ArrowLeft');
  await expectPhoto(gallery, 'medias');
});

test('the text under the photo tells its use, one at a time', async ({ page }) => {
  await page.goto(KIT_PATH);
  const gallery = await openPhoto(page);
  for (const [index, words] of [
    copy.text.labelPhotoItem,
    copy.text.labelUsesWholeThingsInSizes,
    copy.text.labelSizeSmallThings,
    copy.text.labelSizeMediumThings,
    copy.text.labelSizeLargeThings,
  ].entries()) {
    await choicesOf(gallery).nth(index).click();
    const texts = gallery.locator('[data-part="gallery-text"]').filter({ visible: true });
    await expect(texts).toHaveCount(1);
    await expect(texts).toContainText(words);
  }
});

for (const viewport of [{ height: 882, width: 344 }, { height: 568, width: 320 }, phoneViewport]) {
  test(`the measure of a size stays in one line at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    const gallery = await openPhoto(page);
    const measures = gallery.locator('[data-part="gallery-text"] strong');
    expect(new Set(await lineCounts(measures))).toStrictEqual(new Set([1]));
  });
}

for (const viewport of [desktopViewport, phoneViewport, sidewaysPhoneViewport]) {
  test(`the enlarged photo says that it loads and keeps its place at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    await expectSteadyLoading(page, async () => {
      await openPhoto(page);
    });
  });
}

for (const viewport of [desktopViewport, narrowPhoneViewport, phoneViewport]) {
  test(`every enlarged photo says that it is illustrative at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await openGalleryWithoutMotion(page, KIT_PATH, viewport);
    const gallery = await openPhoto(page);
    const note = gallery.locator('[data-part="picture-note"]');
    await visitPhotos(gallery, kitViews, () => expectNoteInCorner(note));
  });
}

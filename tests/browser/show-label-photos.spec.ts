import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { activeSchoolLabels } from '#source/school-labels';
import { boxOf, horizontalOverflow } from '#tests/browser/helpers/boxes';
import { isPictureDrawn } from '#tests/browser/helpers/hold-pictures';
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
const MOST_TITLE_LINES = 2;
const TARGET_SIZE_IN_PIXELS = 44;
const labels = await activeSchoolLabels();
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

test('the keys go around the enlarged photos @safari', async ({ page }) => {
  await page.goto(KIT_PATH);
  const gallery = await openPhoto(page);
  await expectPhoto(gallery, '');
  for (const view of [kitViews.slice(1), kitViews.slice(0, 1)].flat()) {
    await page.keyboard.press('ArrowRight');
    await expectPhoto(gallery, view);
  }
  for (const view of kitViews.toReversed()) {
    await page.keyboard.press('ArrowLeft');
    await expectPhoto(gallery, view);
  }
});

test('the head of the dialog tells what each photo shows, one at a time', async ({ page }) => {
  await page.goto(KIT_PATH);
  const gallery = await openPhoto(page);
  for (const [index, words] of [
    'Papel fotográfico gloss',
    copy.text.labelUsesWholeThingsInSizes,
    copy.text.labelSizeSmallThings,
    copy.text.labelSizeMediumThings,
    copy.text.labelSizeLargeThings,
  ].entries()) {
    await choicesOf(gallery).nth(index).click();
    const names = page.locator('[data-part="gallery-name"]').filter({ visible: true });
    await expect(names).toHaveCount(1);
    await expect(names).toContainText(words);
  }
});

for (const viewport of [
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  sidewaysPhoneViewport,
]) {
  for (const { path, views } of galleryItems) {
    test(`the photos of ${path} have their name by the title and their note at the end at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
      page,
    }) => {
      await openGalleryWithoutMotion(page, path, viewport);
      const gallery = await openPhoto(page);
      const dialog = page.getByRole('dialog');
      const title = await boxOf(dialog.getByRole('heading'));
      const close = await boxOf(dialog.getByRole('button', { name: copy.text.closeButton }));
      await visitPhotos(gallery, views, async () => {
        const name = await boxOf(currentPart(dialog, 'gallery-name'));
        const frame = await boxOf(gallery.locator('[data-part="gallery-frame"]'));
        if (viewport.width <= phoneViewport.width) {
          expect(name.y).toBeGreaterThanOrEqual(title.y + title.height);
        } else {
          expect(name.x).toBeGreaterThanOrEqual(title.x + title.width);
        }
        expect(name.x + name.width).toBeLessThanOrEqual(close.x);
        expect(name.y + name.height).toBeLessThanOrEqual(frame.y);
        const note = await boxOf(currentPart(dialog, 'gallery-text'));
        const thumbnails = await boxOf(gallery.locator('[data-part="gallery-thumbnails"]'));
        expect(note.y).toBeGreaterThanOrEqual(thumbnails.y + thumbnails.height);
      });
    });
  }
}

for (const viewport of [
  desktopViewport,
  { height: 568, width: 320 },
  { height: 667, width: 375 },
  { height: 882, width: 344 },
  { height: 956, width: 440 },
  phoneViewport,
]) {
  test(`every name of a photo stays in one line at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    for (const { slug } of labels) {
      await openGalleryWithoutMotion(page, `/catalogo/${slug}`, viewport);
      await openPhoto(page);
      const names = page.getByRole('dialog').locator('[data-part="gallery-name"]');
      const lines = names.locator('[data-part="gallery-things"], strong');
      expect(new Set(await lineCounts(lines))).toStrictEqual(new Set([1]));
      const close = page.getByRole('dialog').getByRole('button', { name: copy.text.closeButton });
      const { x: end } = await boxOf(close);
      for (const name of await names.all()) {
        const { width, x: start } = await boxOf(name);
        expect(start + width).toBeLessThanOrEqual(end);
      }
      const title = page.getByRole('dialog').getByRole('heading');
      const [titleLines] = await lineCounts(title);
      expect(titleLines).toBeLessThanOrEqual(MOST_TITLE_LINES);
    }
  });
}

for (const viewport of [desktopViewport, phoneViewport, sidewaysPhoneViewport]) {
  test(`the enlarged photo says that it loads and keeps its place at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await expectSteadyLoading(page, async () => {
      await page.goto(KIT_PATH, { waitUntil: 'domcontentloaded' });
      await openPhoto(page);
    });
  });
}

for (const viewport of [{ height: 568, width: 320 }, desktopViewport, phoneViewport]) {
  test(`the thumbnails below the enlarged photo show each photo at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await openGalleryWithoutMotion(page, KIT_PATH, viewport);
    const gallery = await openPhoto(page);
    const choices = choicesOf(gallery);
    const frame = await boxOf(gallery.locator('[data-part="gallery-frame"]'));
    await expect(choices).toHaveCount(kitViews.length);
    for (const choice of await choices.all()) {
      await expect.poll(() => isPictureDrawn(choice.locator('img'))).toBe(true);
      await expect(choice).toBeInViewport({ ratio: 1 });
      const box = await boxOf(choice);
      expect(box.y).toBeGreaterThan(frame.y + frame.height);
      expect(Math.min(box.height, box.width)).toBeGreaterThanOrEqual(TARGET_SIZE_IN_PIXELS);
    }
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

function currentPart(dialog: Locator, name: string): Locator {
  return dialog.locator(`[data-part="${name}"][data-current]`);
}

import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { dragAcross } from '#tests/browser/helpers/finger';
import {
  choicesOf,
  circleOf,
  dialogGallery,
  expectPhoto,
  galleryItems,
  kitViews,
  pageGallery,
  shownSlide,
} from '#tests/browser/helpers/item-gallery';

const END_SHARE = 0.8;
const HALF = 0.5;
const KIT_PATH = '/catalogo/kit-basico';
const NEAR_END_SHARE = 0.75;
const START_SHARE = 0.2;

for (const { path, views } of galleryItems) {
  for (const { distance, way } of [
    { distance: 1, way: 'forward' },
    { distance: -1, way: 'back' },
  ]) {
    test(`a finger that goes ${way} sees every photo of ${path} and the first one again @touch`, async ({
      page,
    }) => {
      await page.goto(path);
      await passPhotos(pageGallery(page), views, distance);
      await page.goto(`${path}?foto`);
      await passPhotos(dialogGallery(page), views, distance);
    });
  }
}

for (const { distance, way } of [
  { distance: 1, way: 'forward' },
  { distance: -1, way: 'back' },
]) {
  test(`a finger in a hurry that goes ${way} passes one photo at each time and never stops @touch`, async ({
    page,
  }) => {
    await page.goto(KIT_PATH);
    await hurryPhotos(pageGallery(page), kitViews, distance);
    await page.goto(`${KIT_PATH}?foto`);
    await hurryPhotos(dialogGallery(page), kitViews, distance);
  });
}

test('a finger that comes back before it leaves keeps the photo and does not open it @touch', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await dragAcross(gallery.locator('[data-part="gallery-frame"]'), [
    END_SHARE,
    HALF,
    NEAR_END_SHARE,
  ]);
  await expectPhoto(gallery, '');
  await expect(page.getByRole('dialog')).toBeHidden();
});

async function hurryPhotos(
  gallery: Locator,
  views: ReadonlyArray<string>,
  distance: number,
): Promise<void> {
  const circleViews = circleOf(views, distance);
  for (const view of [circleViews, circleViews].flat()) {
    await swipe(gallery, distance);
    await expect(shownSlide(gallery)).toHaveAttribute('data-view', view);
  }
  await expectPhoto(gallery, circleViews.at(-1) ?? '');
}

async function passPhotos(
  gallery: Locator,
  views: ReadonlyArray<string>,
  distance: number,
): Promise<void> {
  for (const view of circleOf(views, distance)) {
    await swipe(gallery, distance);
    await expectPhoto(gallery, view);
    const choice = choicesOf(gallery).nth(views.indexOf(view));
    await expect(choice).toHaveAttribute('aria-current', 'true');
  }
}

async function swipe(gallery: Locator, distance: number): Promise<void> {
  const shares = [END_SHARE, START_SHARE];
  const frame = gallery.locator('[data-part="gallery-frame"]');
  await dragAcross(frame, distance > 0 ? shares : shares.toReversed());
}

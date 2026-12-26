import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy, labelPhotoCount, labelPhotoTitle } from '#source/copy';
import { boxesOf, boxOf, centerOf, horizontalOverflow } from '#tests/browser/helpers/boxes';
import { isPictureDrawn } from '#tests/browser/helpers/hold-pictures';
import {
  choicesOf,
  dialogGallery,
  expectPhoto,
  expectWholeLabels,
  galleryItems,
  galleryViewports,
  kitViews,
  openGalleryWithoutMotion,
  openPhoto,
  pageGallery,
  photoButton,
  shownSlide,
  visitPhotos,
} from '#tests/browser/helpers/label-gallery';
import { settlePage } from '#tests/browser/helpers/motion';
import { crowdedOrder, fillOrder } from '#tests/browser/helpers/order-fields';
import { expectNoteInCorner } from '#tests/browser/helpers/picture-note';
import {
  desktopViewport,
  laptopViewport,
  largeDesktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  sidewaysPhoneViewport,
  sizeName,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const HALF = 0.5;
const KIT_PATH = '/catalogo/kit-basico';
const LAST_KIT_VIEW = 'grandes';
const SHEET_PATH = '/catalogo/cartela-avulsa';
const SIDE_SHARE = 0.05;
const TARGET_SIZE_IN_PIXELS = 44;

for (const { path, views } of galleryItems) {
  test(`the thumbnails of ${path} bring each photo to the place of the first @safari`, async ({
    page,
  }) => {
    await page.goto(path);
    const gallery = pageGallery(page);
    const choices = choicesOf(gallery);
    await expect(choices).toHaveCount(views.length);
    await expectPhoto(gallery, '');
    for (const [index, view] of [...views.entries()].toReversed()) {
      await choices.nth(index).click();
      await expectPhoto(gallery, view);
      await expect(gallery.locator('[aria-current="true"]')).toHaveCount(1);
      await expect(choices.nth(index)).toHaveAttribute('aria-current', 'true');
    }
  });
}

for (const { path, views } of galleryItems) {
  for (const { distance, way } of [
    { distance: 1, way: 'forward' },
    { distance: -1, way: 'back' },
  ]) {
    test(`a finger that goes ${way} sees every photo of ${path} and the first one again @safari`, async ({
      page,
    }) => {
      await page.goto(path);
      await passPhotos(pageGallery(page), views, distance);
      await page.goto(`${path}?foto`);
      await passPhotos(dialogGallery(page), views, distance);
    });
  }
}

test('the photo stays the same when the screen changes its shape @safari', async ({ page }) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  for (const [index, view] of kitViews.entries()) {
    await choicesOf(gallery).nth(index).click();
    await expectPhoto(gallery, view);
    for (const viewport of [sidewaysPhoneViewport, desktopViewport, phoneViewport]) {
      await page.setViewportSize(viewport);
      await settlePage(page);
      await expectPhoto(gallery, view);
    }
  }
});

test('a phone counts the photos in their corner @touch', async ({ page }) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  const count = gallery.locator('[data-part="gallery-count"]');
  for (const index of kitViews.keys()) {
    await choicesOf(gallery).nth(index).click();
    await expect(count).toHaveText(labelPhotoCount(index, kitViews.length));
    await expect(count).toBeVisible();
  }
});

for (const { distance, name } of [
  { distance: 1, name: copy.text.labelPhotoNext },
  { distance: -1, name: copy.text.labelPhotoPrevious },
]) {
  test(`the arrow "${name}" goes around the photos @mouse`, async ({ page }) => {
    await page.goto(KIT_PATH);
    const gallery = pageGallery(page);
    const arrow = gallery.getByRole('button', { name });
    const circle = circleOf(kitViews, distance);
    for (const view of [circle, circle].flat()) {
      await arrow.click();
      await expectPhoto(gallery, view);
      await expect(arrow).toBeFocused();
    }
  });
}

for (const viewport of [desktopViewport, largeDesktopViewport]) {
  test(`the arrows stand in the middle of the height of the photo at ${String(viewport.width)} pixels @mouse`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    for (const gallery of [pageGallery(page), await openPhoto(page)]) {
      const frame = await boxOf(gallery.locator('[data-part="gallery-frame"]'));
      for (const arrow of await boxesOf(gallery.locator('[data-part="gallery-arrow"]'))) {
        expect(Math.abs(centerOf(arrow).top - centerOf(frame).top)).toBeLessThanOrEqual(1);
      }
    }
  });
}

test('an arrow pressed in a hurry passes one photo for each press @mouse', async ({ page }) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await gallery.getByRole('button', { name: copy.text.labelPhotoNext }).click({ clickCount: 7 });
  await expectPhoto(gallery, 'pequenas');
});

test('a phone passes the photos without arrows over them @touch', async ({ page }) => {
  await page.goto(KIT_PATH);
  await choicesOf(pageGallery(page)).nth(1).click();
  await expect(page.locator('[data-part="gallery-arrow"]').filter({ visible: true })).toHaveCount(
    0,
  );
});

test('only the photo on the screen answers to the keyboard and to a screen reader', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await expect(shownSlide(gallery)).toHaveCount(1);
  await choicesOf(gallery).last().click();
  await expectPhoto(gallery, LAST_KIT_VIEW);
  await expect(shownSlide(gallery)).toHaveCount(1);
  await expect(shownSlide(gallery).getByRole('img')).toHaveAccessibleName(
    copy.text.labelUsesLargePicture,
  );
});

test('every thumbnail says the use that it shows', async ({ page }) => {
  await page.goto(KIT_PATH);
  const names = [
    'Kit Básico',
    copy.text.labelPhotoDesk,
    labelPhotoTitle('2x5 cm', copy.text.labelSizeSmallThings),
    labelPhotoTitle('3x5 cm', copy.text.labelSizeMediumThings),
    labelPhotoTitle('6x8 cm', copy.text.labelSizeLargeThings),
  ];
  const choices = choicesOf(pageGallery(page));
  for (const [index, name] of names.entries()) {
    await expect(choices.nth(index)).toHaveAccessibleName(name);
  }
});

test('the name of a thumbnail stays below it and away from the line of the photo @mouse', async ({
  page,
}) => {
  await page.setViewportSize(largeDesktopViewport);
  await page.goto(KIT_PATH);
  const first = choicesOf(pageGallery(page)).first();
  await first.hover();
  const tooltip = page.locator('[data-part="tooltip"]');
  await expect(tooltip).toHaveText('Kit Básico');
  await settlePage(page);
  const thumbnail = await boxOf(first);
  const { y: top } = await boxOf(tooltip);
  expect(top).toBeGreaterThanOrEqual(thumbnail.y + thumbnail.height);
});

test('a finger on a button of the photos shows no tooltip @touch @safari', async ({ page }) => {
  await page.goto(KIT_PATH);
  const tooltip = page.locator('[data-part="tooltip"]');
  await choicesOf(pageGallery(page)).nth(1).tap();
  await expectPhoto(pageGallery(page), 'mesa');
  await expect(tooltip).toBeEmpty();
  const enlarged = await openPhoto(page);
  await page.getByRole('button', { name: copy.text.closeButton }).tap();
  await expect(enlarged).toBeHidden();
  await expect(tooltip).toBeEmpty();
});

for (const { captions, path } of [
  { captions: 1, path: '/catalogo/adesivo-de-vinil' },
  { captions: 1, path: '/catalogo/chaveiro' },
  { captions: 4, path: KIT_PATH },
]) {
  test(`only the desk and the sizes have a name on the photos of ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(pageGallery(page).locator('[data-part="gallery-caption"]')).toHaveCount(captions);
  });
}

test('a size of the order brings its photo', async ({ page }) => {
  await page.goto(SHEET_PATH);
  const gallery = pageGallery(page);
  for (const { mark, view } of [
    { mark: 'G', view: 'grandes' },
    { mark: 'P', view: 'pequenas' },
    { mark: 'M', view: 'medias' },
  ]) {
    const size = page.locator(`input[data-mark="${mark}"]`);
    await page.locator('[data-part="radio-button"]').filter({ has: size }).click();
    await expectPhoto(gallery, view);
  }
});

for (const { path, views } of galleryItems) {
  test(`a touch on a mark of the desk of ${path} brings its photo without opening it @safari`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    const gallery = pageGallery(page);
    const uses = views.filter((view) => view.length > 0 && view !== 'mesa');
    const pins = shownSlide(gallery).locator('[data-part="label-use-pin"]');
    for (const [index, view] of uses.entries()) {
      await choicesOf(gallery).nth(1).click();
      await expectPhoto(gallery, 'mesa');
      await expect(pins).toHaveCount(uses.length);
      await pins.nth(index).click();
      await expectPhoto(gallery, view);
      await expect(page.getByRole('dialog')).toBeHidden();
    }
  });

  test(`the marks of the desk of ${path} read in the order of the photos`, async ({ page }) => {
    await page.goto(path);
    const gallery = pageGallery(page);
    await choicesOf(gallery).nth(1).click();
    await expectPhoto(gallery, 'mesa');
    const pins = await boxesOf(shownSlide(gallery).locator('[data-part="label-use-pin"]'));
    const places = pins.map((pin) => centerOf(pin).left + centerOf(pin).top);
    expect(places).toStrictEqual(places.toSorted((one, other) => one - other));
  });
}

test('the photo that is on the page opens enlarged and closes on the last one seen @safari', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await choicesOf(gallery).nth(kitViews.indexOf('medias')).click();
  await expectPhoto(gallery, 'medias');
  const enlarged = await openPhoto(page);
  await expectPhoto(enlarged, 'medias');
  await choicesOf(enlarged).last().click();
  await expectPhoto(enlarged, LAST_KIT_VIEW);
  await page.keyboard.press('Escape');
  await expect(enlarged).toBeHidden();
  await expectPhoto(gallery, LAST_KIT_VIEW);
  await expect(photoButton(gallery)).toBeFocused();
});

test('the photos of the uses wait for the first one, and most of them for a touch @safari', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  const [item, desk, ...uses] = await gallery.locator('[data-part="gallery-slide"] img').all();
  for (const photo of [item, desk]) {
    await expect.poll(() => (photo == null ? false : isPictureDrawn(photo))).toBe(true);
  }
  for (const photo of uses) {
    expect(await isPictureDrawn(photo)).toBe(false);
  }
  await choicesOf(gallery).nth(1).click();
  for (const photo of uses) {
    await expect.poll(() => isPictureDrawn(photo)).toBe(true);
  }
});

for (const viewport of [...galleryViewports, laptopViewport, tabletViewport]) {
  test(`every label of the photos on the page is whole and free on a screen of ${sizeName(viewport)} @safari @no-tablet`, async ({
    page,
  }) => {
    for (const { path, views } of galleryItems) {
      const gallery = await openGalleryWithoutMotion(page, path, viewport);
      await fillOrder(page, crowdedOrder);
      await visitPhotos(gallery, views, () => expectWholeLabels(gallery));
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    }
  });
}

for (const viewport of [desktopViewport, largeDesktopViewport, phoneViewport]) {
  test(`every thing keeps away from the sides of its photo at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    for (const { path, views } of galleryItems) {
      const gallery = await openGalleryWithoutMotion(page, path, viewport);
      await visitPhotos(gallery, views, async () => {
        const scenes = shownSlide(gallery).locator('[data-part="label-use-scene"]');
        for (const share of await scenes.evaluateAll(sideShares, HALF)) {
          expect(share).toBeGreaterThanOrEqual(SIDE_SHARE);
        }
      });
    }
  });
}

for (const viewport of [desktopViewport, narrowPhoneViewport, phoneViewport, tabletViewport]) {
  test(`every photo has the note in its corner and keeps the page still at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    const gallery = await openGalleryWithoutMotion(page, KIT_PATH, viewport);
    await settlePage(page);
    const card = page.locator('[data-part="label-card"]');
    const start = await boxOf(card);
    await visitPhotos(gallery, kitViews, async () => {
      await expectNoteInCorner(gallery.locator('[data-part="picture-note"]'));
      const { height } = await boxOf(card);
      expect(height).toBe(start.height);
    });
  });
}

for (const viewport of [narrowPhoneViewport, phoneViewport]) {
  test(`every thumbnail is easy to touch at ${String(viewport.width)} pixels @touch @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    await expectEasyToTouch(page, choicesOf(pageGallery(page)));
  });
}

function circleOf(views: ReadonlyArray<string>, distance: number): ReadonlyArray<string> {
  return distance > 0 ? [views.slice(1), views.slice(0, 1)].flat() : views.toReversed();
}

async function expectEasyToTouch(page: Page, choices: Locator): Promise<void> {
  const { width: screenWidth } = page.viewportSize() ?? phoneViewport;
  for (const box of await boxesOf(choices)) {
    expect(Math.min(box.height, box.width)).toBeGreaterThanOrEqual(TARGET_SIZE_IN_PIXELS);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(screenWidth);
  }
}

async function passPhotos(
  gallery: Locator,
  views: ReadonlyArray<string>,
  distance: number,
): Promise<void> {
  const track = gallery.locator('[data-part="gallery-track"]');
  for (const view of circleOf(views, distance)) {
    await expect.poll(() => track.evaluate(hasRoomAround)).toBe(true);
    await track.evaluate(scrollOnePhoto, distance);
    await expectPhoto(gallery, view);
    const choice = choicesOf(gallery).nth(views.indexOf(view));
    await expect(choice).toHaveAttribute('aria-current', 'true');
  }
}

function hasRoomAround({ clientWidth, scrollLeft, scrollWidth }: Element): boolean {
  return scrollLeft >= clientWidth && scrollWidth - scrollLeft - clientWidth >= clientWidth;
}

function scrollOnePhoto(track: Element, distance: number): void {
  track.scrollBy({ left: track.clientWidth * distance });
}

function sideShares(scenes: ReadonlyArray<Element>, half: number): ReadonlyArray<number> {
  return scenes.map((scene) => {
    const frame = scene.closest('[data-part="gallery-frame"]')?.getBoundingClientRect();
    const share = Number(getComputedStyle(scene).getPropertyValue('--things-width'));
    const { width } = scene.getBoundingClientRect();
    return frame == null ? 0 : (1 - (width * share) / frame.width) * half;
  });
}

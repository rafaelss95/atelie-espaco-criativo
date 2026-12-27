import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { dragAcross, pinch } from '#tests/browser/helpers/finger';
import { isPictureDrawn } from '#tests/browser/helpers/hold-pictures';
import {
  choicesOf,
  expectPhoto,
  galleryItems,
  openPhoto,
  pageGallery,
  photoButton,
  shownSlide,
} from '#tests/browser/helpers/item-gallery';
import { expectLetteredPicture } from '#tests/browser/helpers/lettered-picture';
import { fillOrder } from '#tests/browser/helpers/order-fields';

const DRAG_END_SHARE = 0.02;
const DRAG_START_SHARE = 0.95;
const KIT_PATH = '/catalogo/kit-basico';
const LARGE_SIZES_PATTERN = /^\d+px$/u;
const LARGE_WIDTH_IN_PIXELS = 3000;
const PLACE_TOLERANCE_IN_PIXELS = 1;
const SMALL_PLACE = 2;
const ZOOM = 2;
const order = { name: 'Ana', schoolClass: '2º B' };
const places = [
  { left: 0.3, top: 0.2 },
  { left: 0.6, top: 0.5 },
];

for (const { path, views } of galleryItems) {
  test(`every photo of ${path} grows around the mouse and goes back when it leaves @mouse`, async ({
    page,
  }) => {
    await page.goto(path);
    const gallery = pageGallery(page);
    for (const [index, view] of views.entries()) {
      await choicesOf(gallery).nth(index).click();
      await expectPhoto(gallery, view);
      await expectZoom(page, gallery);
    }
  });
}

test('the enlarged photo grows around the mouse too @mouse', async ({ page }) => {
  await page.goto(KIT_PATH);
  await expectZoom(page, await openPhoto(page));
});

test('the photo with the words of the order gets sharp when it grows @mouse', async ({ page }) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await fillOrder(page, order);
  await expectLetteredPicture(gallery, order);
  await expect(blankPhotoOf(gallery)).not.toHaveAttribute('sizes', LARGE_SIZES_PATTERN);
  await shownSlide(gallery).hover();
  await expect(blankPhotoOf(gallery)).toHaveAttribute('sizes', LARGE_SIZES_PATTERN);
});

test('words written under a still mouse come on a sharp photo @mouse', async ({ page }) => {
  const gallery = await openGrownPhoto(page);
  expect(await isPictureDrawn(blankPhotoOf(gallery))).toBe(false);
  await page.locator('[name="person-name"]').focus();
  await page.keyboard.type('Ana');
  await expectLetteredPicture(gallery, { name: 'Ana', schoolClass: 'Turma' });
  await expect(blankPhotoOf(gallery)).toHaveAttribute('sizes', LARGE_SIZES_PATTERN);
});

test('a click on the photo that grew opens it enlarged @mouse', async ({ page }) => {
  await openGrownPhoto(page);
  await page.mouse.down();
  await page.mouse.up();
  await expect(page.getByRole('dialog')).toBeVisible();
});

test('the marks of the desk keep their size while the photo grows @mouse', async ({ page }) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await choicesOf(gallery).nth(1).click();
  await expectPhoto(gallery, 'mesa');
  const pin = shownSlide(gallery).locator('[data-part="item-use-pin"]').first();
  const before = await boxOf(pin);
  await pin.hover();
  await expect.poll(() => zoomOf(gallery)).toBe(ZOOM);
  await expect
    .poll(async () => {
      const after = await boxOf(pin);
      return Math.abs(after.width - before.width);
    })
    .toBeLessThanOrEqual(PLACE_TOLERANCE_IN_PIXELS);
});

test('the photo stays still for who asks for less motion @mouse', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await shownSlide(gallery).hover();
  expect(await zoomOf(gallery)).toBe(1);
});

test('a finger does not make the photo of the page grow @touch', async ({ page }) => {
  await page.goto(`${KIT_PATH}?foto`);
  await shownSlide(page.getByRole('dialog')).tap();
  expect(await zoomOf(page.getByRole('dialog'))).toBe(1);
});

test('the photo gets sharp when two fingers make the page grow @touch', async ({ page }) => {
  await page.goto(`${KIT_PATH}?foto=medias`);
  const photo = shownSlide(page.getByRole('dialog')).locator('[data-part="item-use-print"] img');
  await expect.poll(() => isPictureDrawn(photo)).toBe(true);
  expect(await fileWidthOf(photo)).toBeLessThan(LARGE_WIDTH_IN_PIXELS);
  await pinch(page, ZOOM);
  await expect.poll(() => fileWidthOf(photo)).toBeGreaterThan(LARGE_WIDTH_IN_PIXELS);
});

test('the next photo is sharp too while the page stays grown @touch', async ({ page }) => {
  await page.goto(`${KIT_PATH}?foto=pequenas`);
  const dialog = page.getByRole('dialog');
  await expectPhoto(dialog, 'pequenas');
  await pinch(page, ZOOM);
  await page.keyboard.press('ArrowRight');
  await expectPhoto(dialog, 'medias');
  const photo = shownSlide(dialog).locator('[data-part="item-use-print"] img');
  await expect.poll(() => fileWidthOf(photo)).toBeGreaterThan(LARGE_WIDTH_IN_PIXELS);
});

test('a photo dragged all the way is sharp too while the page stays grown @touch', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await choicesOf(gallery).nth(SMALL_PLACE).click();
  await expectPhoto(gallery, 'pequenas');
  await pinch(page, ZOOM);
  await dragAcross(gallery.locator('[data-part="gallery-frame"]'), [
    DRAG_START_SHARE,
    DRAG_END_SHARE,
  ]);
  await expectPhoto(gallery, 'medias');
  const photo = shownSlide(gallery).locator('[data-part="item-use-print"] img');
  await expect.poll(() => fileWidthOf(photo)).toBeGreaterThan(LARGE_WIDTH_IN_PIXELS);
});

test('a line below the photo tells what the mouse does, and no tooltip does @mouse', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const hint = page.locator('[data-part="item-page-contents"] [data-part="gallery-hint"]');
  await expect(hint.getByText(copy.text.labelPhotoHintMouse)).toBeVisible();
  await expect(hint.getByText(copy.text.labelPhotoHintClick)).toBeVisible();
  await expect(hint.getByText(copy.text.labelPhotoHintTouch)).toBeHidden();
  await expect(photoButton(pageGallery(page))).not.toHaveAttribute('data-tooltip');
});

test('a line in the enlarged photo tells what the mouse does @mouse', async ({ page }) => {
  for (const path of [`${KIT_PATH}?foto`, '/?onde-usar=medias']) {
    await page.goto(path);
    const hint = page.getByRole('dialog').locator('[data-part="gallery-hint"]');
    await expect(hint).toHaveText(copy.text.labelPhotoHintMouse);
    await expect(hint).toBeVisible();
  }
});

test('the enlarged photo tells nothing about a mouse to a finger @touch', async ({ page }) => {
  await page.goto(`${KIT_PATH}?foto`);
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(copy.text.labelPhotoHintMouse)).toBeHidden();
});

test('a line below the photo tells what a finger does @touch', async ({ page }) => {
  await page.goto(KIT_PATH);
  const hint = page.locator('[data-part="item-page-contents"] [data-part="gallery-hint"]');
  await expect(hint.getByText(copy.text.labelPhotoHintTouch)).toBeVisible();
  await expect(hint.getByText(copy.text.labelPhotoHintClick)).toBeHidden();
});

function blankPhotoOf(gallery: Locator): Locator {
  return shownSlide(gallery).locator('[data-part="blank-label-picture"]');
}

async function expectZoom(page: Page, gallery: Locator): Promise<void> {
  const frame = await boxOf(gallery.locator('[data-part="gallery-frame"]'));
  const photo = shownSlide(gallery).locator('[data-part="gallery-zoom"]');
  for (const { left, top } of places) {
    await page.mouse.move(frame.x + frame.width * left, frame.y + frame.height * top);
    await expect.poll(() => zoomOf(gallery)).toBe(ZOOM);
    const box = await boxOf(photo);
    expect(Math.abs(box.x - frame.x + frame.width * left)).toBeLessThanOrEqual(
      PLACE_TOLERANCE_IN_PIXELS,
    );
    expect(Math.abs(box.y - frame.y + frame.height * top)).toBeLessThanOrEqual(
      PLACE_TOLERANCE_IN_PIXELS,
    );
  }
  await page.mouse.move(0, 0);
  await expect.poll(() => zoomOf(gallery)).toBe(1);
}

function fileWidthOf(photo: Locator): Promise<number> {
  return photo.evaluate((image) => (image instanceof HTMLImageElement ? image.naturalWidth : 0));
}

async function openGrownPhoto(page: Page): Promise<Locator> {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await shownSlide(gallery).hover();
  await expect.poll(() => zoomOf(gallery)).toBe(ZOOM);
  return gallery;
}

function zoomOf(gallery: Locator): Promise<number> {
  return shownSlide(gallery)
    .locator('[data-part="gallery-zoom"]')
    .evaluate((photo) => {
      const { scale } = getComputedStyle(photo);
      return scale === 'none' ? 1 : Number(scale);
    });
}

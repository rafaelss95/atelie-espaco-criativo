import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { dragAcross, pinch, spreadFingers } from '#tests/browser/helpers/finger';
import {
  choicesOf,
  dialogGallery,
  expectPhoto,
  openPhoto,
  shownSlide,
} from '#tests/browser/helpers/item-gallery';

const CLOSED_SHARE = 0.2;
const EDGE_IN_PIXELS = 1;
const GROWN_SCALE = 2;
const HALF_SHARE = 0.5;
const KIT_PATH = '/catalogo/kit-basico';
const LARGE_SIZES_PATTERN = /^\d+px$/u;
const NEAR_SHARE = 0.4;
const OPEN_SHARE = 0.8;
const SCALE_STEPS = 100;
const SLIGHTLY_WIDER_SHARE = 0.41;
const openShares = [CLOSED_SHARE, OPEN_SHARE];
const passShares = [OPEN_SHARE, CLOSED_SHARE];

for (const path of [`${KIT_PATH}?foto`, '/?onde-usar=medias']) {
  test(`two fingers make only the photo of ${path} grow, and a button restores it @touch`, async ({
    page,
  }) => {
    await page.goto(path);
    const gallery = dialogGallery(page);
    await expect(restoreButton(gallery)).toBeHidden();
    await spreadFingers(frameOf(gallery), openShares);
    await expect.poll(() => scaleOf(gallery)).toBeGreaterThan(GROWN_SCALE);
    await expect(frameOf(gallery)).not.toHaveAttribute('data-page-grown');
    await restoreButton(gallery).tap();
    await expect.poll(() => scaleOf(gallery)).toBe(1);
    await expect(restoreButton(gallery)).toBeHidden();
  });
}

test('one finger moves the photo that grew, up to its edge, and passes no photo @touch', async ({
  page,
}) => {
  const gallery = await openGrownPhoto(page);
  const frame = await boxOf(frameOf(gallery));
  const before = await boxOf(photoOf(gallery));
  await dragAcross(frameOf(gallery), [HALF_SHARE, NEAR_SHARE]);
  const moved = await boxOf(photoOf(gallery));
  expect(moved.x).toBeLessThan(before.x);
  await dragAcross(frameOf(gallery), passShares);
  await dragAcross(frameOf(gallery), passShares);
  await dragAcross(frameOf(gallery), passShares);
  const { width, x: left } = await boxOf(photoOf(gallery));
  expect(Math.abs(left + width - frame.x - frame.width)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
  await expectPhoto(gallery, '');
});

test('one finger passes the photos again after the zoom is restored @touch', async ({ page }) => {
  const gallery = await openGrownPhoto(page);
  await restoreButton(gallery).tap();
  await expect.poll(() => scaleOf(gallery)).toBe(1);
  await dragAcross(frameOf(gallery), passShares);
  await expectPhoto(gallery, 'mesa');
});

test('the keys still pass the photos after the zoom is restored @touch', async ({ page }) => {
  const gallery = await openGrownPhoto(page);
  await restoreButton(gallery).tap();
  await expect(restoreButton(gallery)).toBeHidden();
  await page.keyboard.press('ArrowRight');
  await expectPhoto(gallery, 'mesa');
});

test('another photo comes whole while the last one was grown @touch', async ({ page }) => {
  const gallery = await openGrownPhoto(page);
  await choicesOf(gallery).last().tap();
  await expectPhoto(gallery, 'grandes');
  expect(await scaleOf(gallery)).toBe(1);
  await expect(restoreButton(gallery)).toBeHidden();
  await choicesOf(gallery).first().tap();
  await expectPhoto(gallery, '');
  await expect.poll(() => scaleOf(gallery)).toBe(1);
});

test('a photo that a mouse brings for a moment passes under a finger @touch', async ({ page }) => {
  const gallery = await openGrownPhoto(page);
  await choicesOf(gallery).last().hover();
  await expectPhoto(gallery, 'grandes');
  await dragAcross(frameOf(gallery), passShares);
  await expectPhoto(gallery, '');
  await expect(restoreButton(gallery)).toBeHidden();
});

test('a mark of the desk answers to the first touch after two fingers @touch', async ({ page }) => {
  await page.goto(`${KIT_PATH}?foto=mesa`);
  const gallery = dialogGallery(page);
  await expectPhoto(gallery, 'mesa');
  await spreadFingers(frameOf(gallery), [NEAR_SHARE, HALF_SHARE]);
  await expect(restoreButton(gallery)).toBeVisible();
  await shownSlide(gallery).locator('[data-part="item-use-pin"]').first().tap();
  await expectPhoto(gallery, 'pequenas');
});

test('a finger that moves the photo that grew opens no mark under it @touch', async ({ page }) => {
  const gallery = await openGrownPhoto(page);
  const surface = gallery.locator('[data-part="gallery-surface"]');
  await dragAcross(frameOf(gallery), [HALF_SHARE, NEAR_SHARE]);
  await expect(surface).toHaveAttribute('data-dragged');
});

test('a photo closed while it was grown opens whole again @touch', async ({ page }) => {
  await page.goto(KIT_PATH);
  const gallery = await openPhoto(page);
  await spreadFingers(frameOf(gallery), openShares);
  await expect(restoreButton(gallery)).toBeVisible();
  await page.getByRole('button', { name: copy.text.closeButton }).tap();
  await expect(gallery).toBeHidden();
  await openPhoto(page);
  expect(await scaleOf(gallery)).toBe(1);
  await expect(restoreButton(gallery)).toBeHidden();
});

test('fingers that barely spread leave the photo whole @touch', async ({ page }) => {
  await page.goto(`${KIT_PATH}?foto`);
  const gallery = dialogGallery(page);
  await spreadFingers(frameOf(gallery), [NEAR_SHARE, SLIGHTLY_WIDER_SHARE]);
  await expect.poll(() => scaleOf(gallery)).toBe(1);
  await expect(restoreButton(gallery)).toBeHidden();
});

test('the photo that two fingers make grow gets sharp @touch', async ({ page }) => {
  const gallery = await openGrownPhoto(page);
  await expect(shownSlide(gallery).locator('img').first()).toHaveAttribute(
    'sizes',
    LARGE_SIZES_PATTERN,
  );
});

test('a page that was already grown keeps the fingers for itself @touch', async ({ page }) => {
  await page.goto(`${KIT_PATH}?foto`);
  const gallery = dialogGallery(page);
  const surface = gallery.locator('[data-part="gallery-surface"]');
  await expect(surface).toHaveCSS('touch-action', 'none');
  await pinch(page, GROWN_SCALE);
  await expect(surface).toHaveCSS('touch-action', 'pan-y pinch-zoom');
  await pinch(page, 1);
  await expect(surface).toHaveCSS('touch-action', 'none');
});

function frameOf(gallery: Locator): Locator {
  return gallery.locator('[data-part="gallery-frame"]');
}

async function openGrownPhoto(page: Page): Promise<Locator> {
  await page.goto(`${KIT_PATH}?foto`);
  const gallery = dialogGallery(page);
  await expect(frameOf(gallery)).not.toHaveAttribute('data-loading');
  await spreadFingers(frameOf(gallery), openShares);
  await expect(restoreButton(gallery)).toBeVisible();
  return gallery;
}

function photoOf(gallery: Locator): Locator {
  return shownSlide(gallery).locator('[data-part="gallery-photo"]');
}

function restoreButton(gallery: Locator): Locator {
  return gallery.getByRole('button', { name: copy.text.restorePhoto });
}

async function scaleOf(gallery: Locator): Promise<number> {
  const frame = await boxOf(frameOf(gallery));
  const photo = await boxOf(photoOf(gallery));
  return Math.round((photo.width / frame.width) * SCALE_STEPS) / SCALE_STEPS;
}

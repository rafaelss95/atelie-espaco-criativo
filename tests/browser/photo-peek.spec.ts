import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { labelPhotoCount } from '#source/copy';
import { boxOf, centerOf } from '#tests/browser/helpers/boxes';
import {
  choicesOf,
  expectPhoto,
  kitViews,
  openPhoto,
  pageGallery,
} from '#tests/browser/helpers/item-gallery';
import { expectLetteredPicture } from '#tests/browser/helpers/lettered-picture';
import { settlePage } from '#tests/browser/helpers/motion';
import { desktopViewport } from '#tests/browser/helpers/viewports';

const DIALOG_PATH = '/catalogo/kit-basico?foto';
const KIT_PATH = '/catalogo/kit-basico';
const MEDIUM_COUNT = labelPhotoCount(kitViews.indexOf('medias'), kitViews.length);
const PAUSE_IN_MILLISECONDS = 1000;
const SCROLL_IN_PIXELS = 100;
const SHEET_PATH = '/catalogo/cartela-avulsa';
const SMALL_COUNT = labelPhotoCount(kitViews.indexOf('pequenas'), kitViews.length);

test.use({ viewport: desktopViewport });

test('a mouse on a thumbnail of the page shows its photo until the mouse leaves @mouse', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await sizeOf(gallery, 'P').click();
  await expectPhoto(gallery, 'pequenas');
  await sizeOf(gallery, 'M').hover();
  await expectPhoto(gallery, 'medias');
  await expect(gallery.locator('[data-part="gallery-count"]')).toHaveText(MEDIUM_COUNT);
  await sizeOf(gallery, 'G').hover();
  await expectPhoto(gallery, 'grandes');
  await expect(sizeOf(gallery, 'P')).toHaveAttribute('aria-current', 'true');
  await page.getByRole('heading', { level: 1 }).hover();
  await expectPhoto(gallery, 'pequenas');
  await expect(gallery.locator('[data-part="gallery-count"]')).toHaveText(SMALL_COUNT);
});

test('a click on the thumbnail under the mouse keeps its photo @mouse', async ({ page }) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await sizeOf(gallery, 'M').hover();
  await expectPhoto(gallery, 'medias');
  await sizeOf(gallery, 'M').click();
  await expect(sizeOf(gallery, 'M')).toHaveAttribute('aria-current', 'true');
  await page.clock.install();
  await page.getByRole('heading', { level: 1 }).hover();
  await page.clock.runFor(PAUSE_IN_MILLISECONDS);
  await expectPhoto(gallery, 'medias');
});

test('a mouse on a thumbnail of the dialog changes neither its address nor the photo of the page @mouse', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const gallery = await openPhoto(page);
  await expect(page).toHaveURL(DIALOG_PATH);
  await choicesOf(gallery).last().hover();
  await expectPhoto(gallery, 'grandes');
  await expect(page).toHaveURL(DIALOG_PATH);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expectPhoto(pageGallery(page), '');
});

test('an arrow key passes from the chosen photo while the mouse shows another @mouse', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const gallery = await openPhoto(page);
  await choicesOf(gallery).last().hover();
  await expectPhoto(gallery, 'grandes');
  await page.keyboard.press('ArrowRight');
  await expectPhoto(gallery, 'mesa');
  await expect(page).toHaveURL(`${KIT_PATH}?foto=mesa`);
});

test('the line of the thumbnail under the mouse has not the color of the chosen one @mouse', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  const thumbnail = choicesOf(gallery).last();
  const resting = await lineOf(thumbnail);
  await thumbnail.hover();
  await expect(thumbnail).not.toHaveCSS('box-shadow', resting);
  await settlePage(page);
  expect(await lineOf(thumbnail)).not.toBe(await lineOf(choicesOf(gallery).first()));
});

test('a size chosen by the keyboard leaves the photo under the mouse @mouse', async ({ page }) => {
  await page.goto(SHEET_PATH);
  const gallery = pageGallery(page);
  const sizes = page.locator('[name="label-size"]');
  await sizes.first().focus();
  await choicesOf(gallery).last().hover();
  await expectPhoto(gallery, 'grandes');
  await page.keyboard.press('ArrowRight');
  await expect(sizes.nth(1)).toBeChecked();
  await expectPhoto(gallery, 'grandes');
});

test('writing leaves the photo under the mouse, and the first one has the words when it leaves @mouse', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await page.locator('[name="person-name"]').focus();
  await choicesOf(gallery).last().hover();
  await expectPhoto(gallery, 'grandes');
  await page.keyboard.type('A');
  await expectPhoto(gallery, 'grandes');
  await page.mouse.move(0, 0);
  await expectPhoto(gallery, '');
  await expectLetteredPicture(gallery, { name: 'A', school: 'Escola', schoolClass: 'Turma' });
});

test('a still mouse shows no other photo when a thumbnail scrolls under it @mouse', async ({
  page,
}) => {
  await page.clock.install();
  await page.setViewportSize({ ...desktopViewport, height: 600 });
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  const thumbnail = choicesOf(gallery).last();
  const { left, top } = centerOf(await boxOf(thumbnail));
  const mouseTop = top - SCROLL_IN_PIXELS;
  await page.mouse.move(left, mouseTop);
  await page.mouse.wheel(0, SCROLL_IN_PIXELS);
  await expect
    .poll(async () => {
      const { height, y: thumbnailTop } = await boxOf(thumbnail);
      return thumbnailTop < mouseTop && thumbnailTop + height > mouseTop;
    })
    .toBe(true);
  await page.clock.runFor(PAUSE_IN_MILLISECONDS);
  await expectPhoto(gallery, '');
});

async function lineOf(thumbnail: Locator): Promise<string> {
  const line = await thumbnail.evaluate((element) => getComputedStyle(element).boxShadow);
  return line;
}

function sizeOf(gallery: Locator, mark: string): Locator {
  return choicesOf(gallery).and(gallery.getByRole('button', { name: `${mark}, ` }));
}

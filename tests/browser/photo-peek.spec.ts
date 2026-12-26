import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { boxOf, centerOf } from '#tests/browser/helpers/boxes';
import {
  choicesOf,
  expectLabels,
  expectPhoto,
  openPhoto,
  pageGallery,
  shownSlide,
} from '#tests/browser/helpers/label-gallery';
import { desktopViewport } from '#tests/browser/helpers/viewports';

const KIT_PATH = '/catalogo/kit-basico';
const LARGE_LABEL_COUNT = 3;
const PAUSE_IN_MILLISECONDS = 1000;
const SCROLL_IN_PIXELS = 100;

test.use({ viewport: desktopViewport });

test('a mouse on a thumbnail of the page shows its photo, which stays when the mouse leaves @mouse', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await sizeOf(gallery, 'P').hover();
  await expectPhoto(gallery, 'pequenas');
  await sizeOf(gallery, 'M').hover();
  await expectPhoto(gallery, 'medias');
  await page.getByRole('heading', { level: 1 }).hover();
  await expectPhoto(gallery, 'medias');
  await expect(sizeOf(gallery, 'M')).toHaveAttribute('aria-current', 'true');
});

test('a mouse on a thumbnail of the dialog shows its photo @mouse', async ({ page }) => {
  await page.goto(KIT_PATH);
  const gallery = await openPhoto(page);
  await choicesOf(gallery).last().hover();
  await expectPhoto(gallery, 'grandes');
  await expect(page).toHaveURL(`${KIT_PATH}?foto=grandes`);
});

test('a photo seen with the mouse gets the name as the visitor writes it @mouse', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await choicesOf(gallery).last().hover();
  await expectPhoto(gallery, 'grandes');
  await page.locator('[name="person-name"]').pressSequentially('Ana');
  await expectPhoto(gallery, 'grandes');
  await expectLabels(shownSlide(gallery), LARGE_LABEL_COUNT, /^Ana/u);
});

test('writing still passes the photo of the item after the mouse goes back to it @mouse', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await choicesOf(gallery).last().hover();
  await expectPhoto(gallery, 'grandes');
  await choicesOf(gallery).first().hover();
  await expectPhoto(gallery, '');
  await page.locator('[name="person-name"]').pressSequentially('A');
  await expectPhoto(gallery, 'mesa');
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

function sizeOf(gallery: Locator, mark: string): Locator {
  return choicesOf(gallery).and(gallery.getByRole('button', { name: `${mark}, ` }));
}

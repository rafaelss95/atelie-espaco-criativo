import type { Locator, Page, ViewportSize } from '@playwright/test';
import { expect } from '@playwright/test';
import type { Box } from '#tests/browser/helpers/boxes';
import { copy } from '#source/copy';
import { boxesOf, boxOf, overlaps } from '#tests/browser/helpers/boxes';
import { holdPictures } from '#tests/browser/helpers/hold-pictures';
import { settlePage } from '#tests/browser/helpers/motion';
import { desktopViewport } from '#tests/browser/helpers/viewports';

export const kitViews = ['', 'mesa', 'pequenas', 'medias', 'grandes'];
export const galleryItems = [
  { path: '/catalogo/adesivo-de-vinil', views: ['', 'mesa', 'copos', 'garrafas', 'vasilhas'] },
  { path: '/catalogo/cartela-avulsa', views: kitViews },
  { path: '/catalogo/chaveiro', views: ['', 'mesa', 'estojos', 'lancheiras', 'mochilas'] },
  { path: '/catalogo/kit-basico', views: kitViews },
];
export const galleryViewports = [
  desktopViewport,
  { height: 771, width: 440 },
  { height: 664, width: 390 },
  { height: 660, width: 440 },
  { height: 640, width: 360 },
  { height: 553, width: 375 },
  { height: 568, width: 320 },
  { height: 342, width: 750 },
  { height: 331, width: 667 },
  { height: 335, width: 640 },
  { height: 341, width: 667 },
  { height: 304, width: 640 },
  { height: 600, width: 712 },
  { height: 667, width: 640 },
  { height: 350, width: 640 },
  { height: 580, width: 600 },
];
const PLACE_TOLERANCE_IN_PIXELS = 1;

export function choicesOf(gallery: Locator): Locator {
  return gallery.locator('[data-part="gallery-choice"]');
}

export function circleOf(views: ReadonlyArray<string>, distance: number): ReadonlyArray<string> {
  return distance > 0 ? [views.slice(1), views.slice(0, 1)].flat() : views.toReversed();
}

export function dialogGallery(page: Page): Locator {
  return page.getByRole('dialog').locator('[data-part="item-gallery"]');
}

export async function expectLabels(place: Locator, count: number, text: RegExp): Promise<void> {
  const labels = place.locator('[data-part="item-use-name"]');
  await expect(labels).toHaveText(Array.from({ length: count }, () => text));
}

export async function expectPhoto(gallery: Locator, view: string): Promise<void> {
  const slide = shownSlide(gallery);
  await expect(slide).toHaveAttribute('data-view', view);
  const frame = gallery.locator('[data-part="gallery-frame"]');
  await expect
    .poll(async () => {
      const [slideBox, frameBox] = await Promise.all([boxOf(slide), boxOf(frame)]);
      return Math.abs(slideBox.x - frameBox.x);
    })
    .toBeLessThanOrEqual(PLACE_TOLERANCE_IN_PIXELS);
  await expect(slide.locator('[data-part="gallery-photo"]')).toBeVisible();
}

export async function expectSteadyLoading(page: Page, open: () => Promise<void>): Promise<void> {
  const allow = await holdPictures(page);
  await open();
  const gallery = dialogGallery(page);
  const words = gallery.getByText(copy.text.pictureLoading);
  await expect(words).toBeVisible();
  await settlePage(page);
  const waiting = await boxOf(page.getByRole('dialog'));
  allow();
  await expect(words).toBeHidden();
  await settlePage(page);
  expect(await boxOf(page.getByRole('dialog'))).toStrictEqual(waiting);
}

export async function expectWholeLabels(gallery: Locator): Promise<void> {
  const slide = shownSlide(gallery);
  const frame = await boxOf(gallery.locator('[data-part="gallery-frame"]'));
  const covers = await Promise.all(
    [
      gallery.locator('[data-part="gallery-arrow"]'),
      gallery.locator('[data-part="gallery-count"]'),
      gallery.locator('[data-part="gallery-enlarge"]'),
      gallery.locator('[data-part="picture-note"]'),
      slide.locator('[data-part="gallery-caption"]'),
      slide.locator('[data-part="item-use-pin"]'),
    ].map((parts) => boxesOf(parts)),
  );
  const scenes = slide.locator('[data-part="item-use-scene"]');
  const measures = { frame, half: 0.5, tolerance: PLACE_TOLERANCE_IN_PIXELS };
  expect(await scenes.evaluateAll(cutThings, measures)).toStrictEqual([]);
  for (const box of await boxesOf(slide.locator('[data-part="item-use-name"]'))) {
    expect(box.x).toBeGreaterThanOrEqual(frame.x);
    expect(box.x + box.width).toBeLessThanOrEqual(frame.x + frame.width);
    expect(box.y).toBeGreaterThanOrEqual(frame.y);
    expect(box.y + box.height).toBeLessThanOrEqual(frame.y + frame.height);
    expect(covers.flat().filter((cover) => overlaps(box, cover))).toStrictEqual([]);
  }
}

export function hiddenRoom(part: Locator): Promise<number> {
  return part.evaluate((element) =>
    Math.max(
      element.scrollHeight - element.clientHeight,
      element.scrollWidth - element.clientWidth,
    ),
  );
}

export async function openGalleryWithoutMotion(
  page: Page,
  path: string,
  viewport: ViewportSize,
): Promise<Locator> {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize(viewport);
  await page.goto(path);
  return pageGallery(page);
}

export async function openPhoto(page: Page): Promise<Locator> {
  await photoButton(pageGallery(page)).press('Enter');
  const gallery = dialogGallery(page);
  await expect(gallery).toBeVisible();
  return gallery;
}

export function pageGallery(page: Page): Locator {
  return page.locator('[data-part="item-gallery"]:not(dialog *)');
}

export function photoButton(gallery: Locator): Locator {
  return shownSlide(gallery).getByRole('button', { description: copy.text.enlargePictureLabel });
}

export function shownSlide(gallery: Locator): Locator {
  return gallery.locator('[data-part="gallery-slide"]:not([inert])');
}

export async function visitPhotos(
  gallery: Locator,
  views: ReadonlyArray<string>,
  visit: () => Promise<void> = () => Promise.resolve(),
): Promise<void> {
  for (const [index, view] of views.entries()) {
    await choicesOf(gallery).nth(index).click();
    await expectPhoto(gallery, view);
    await visit();
  }
}

function cutThings(scenes: ReadonlyArray<Element>, { frame, half, tolerance }: Measures): string[] {
  return scenes.flatMap((scene) => {
    const box = scene.getBoundingClientRect();
    const style = getComputedStyle(scene);
    const height = box.height * Number(style.getPropertyValue('--things-height'));
    const width = box.width * Number(style.getPropertyValue('--things-width'));
    const left = box.x + (box.width - width) * half;
    const top = box.y + (box.height - height) * half;
    const isWhole =
      left > frame.x - tolerance &&
      left + width < frame.x + frame.width + tolerance &&
      top > frame.y - tolerance &&
      top + height < frame.y + frame.height + tolerance;
    return isWhole ? [] : [`${String(width)}x${String(height)}`];
  });
}

type Measures = { frame: Box; half: number; tolerance: number };

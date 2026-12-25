import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { holdPictures } from '#tests/browser/helpers/hold-pictures';
import { phoneViewport } from '#tests/browser/helpers/viewports';

const COPIES_WITH_THE_KIT = 3;
const EDGE_IN_PIXELS = 1;
const itemPaths = [
  '/catalogo/kit-ideal',
  '/catalogo/cartela-avulsa-mista',
  '/catalogo/adesivo-de-vinil',
];

for (const path of itemPaths) {
  test(`a pencil writes in the place of the photo of ${path} until it arrives @safari`, async ({
    page,
  }) => {
    const allow = await holdPictures(page);
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    const picture = page.locator('[data-part="label-picture"]');
    await expect(loadingOf(picture)).toBeVisible();
    await expect(picture.getByRole('status').first()).toHaveText(
      new RegExp(copy.text.pictureLoading, 'u'),
    );
    allow();
    await expect(loadingOf(picture)).toBeHidden();
  });

  test(`the photo of ${path} arrives without moving the page`, async ({ page }) => {
    const allow = await holdPictures(page);
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    const picture = page.locator('[data-part="label-picture"]');
    await expect(loadingOf(picture)).toBeVisible();
    const waiting = await boxOf(picture);
    allow();
    await expect(picture).not.toHaveAttribute('data-loading');
    const arrived = await boxOf(picture);
    expect(Math.abs(arrived.height - waiting.height)).toBeLessThan(EDGE_IN_PIXELS);
    expect(arrived.y).toBe(waiting.y);
  });
}

test('the pencil writes before the scripts of the page arrive @safari', async ({ page }) => {
  await holdPictures(page);
  await holdScripts(page);
  await page.goto('/catalogo/kit-basico', { waitUntil: 'commit' });
  const loading = loadingOf(page.locator('[data-part="label-picture"]'));
  await expect(loading).toHaveCSS('opacity', '1');
  await expect(loading).toBeInViewport();
});

test('a photo covers the pencil before the scripts of the page arrive', async ({ page }) => {
  await holdScripts(page);
  await page.goto('/catalogo/kit-basico', { waitUntil: 'commit' });
  const frame = page.locator('[data-part="label-picture"]');
  const photo = frame.locator('[data-part="school-label-picture"]').first();
  await expect.poll(() => photo.evaluate(isDrawn)).toBe(true);
  await expect(loadingOf(frame)).toHaveCSS('opacity', '1');
  await photo.click({ trial: true });
});

test('a small pencil writes on the card of a kit until its photo arrives', async ({ page }) => {
  const allow = await holdPictures(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const card = page.locator('[data-position]').filter({ hasText: 'Kit Maternal' });
  await expect(loadingOf(card)).toBeVisible();
  allow();
  await expect(loadingOf(card)).toBeHidden();
});

test('the copies of a kit in the carousel of a phone lose their pencil too @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(phoneViewport);
  const allow = await holdPictures(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const kits = page.locator('[data-part="kit-track"] [data-part="school-label-link"]');
  const pencils = kits
    .filter({ hasText: 'Kit Maternal' })
    .locator('[data-part="picture-loading"][data-running]');
  await expect(pencils).toHaveCount(COPIES_WITH_THE_KIT);
  allow();
  await expect(pencils).toHaveCount(0);
});

test('the name of a card says nothing about the photo that loads', async ({ page }) => {
  await holdPictures(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const card = page.locator('[data-part="school-label-link"]').first();
  await expect(loadingOf(card)).toBeVisible();
  await expect(card).not.toHaveAccessibleName(new RegExp(copy.text.pictureLoading, 'u'));
});

async function holdScripts(page: Page): Promise<void> {
  await page.route(/\.js$/u, () => Promise.resolve());
}

function isDrawn(photo: HTMLImageElement | SVGElement): boolean {
  return photo instanceof HTMLImageElement && photo.complete && photo.naturalWidth > 0;
}

function loadingOf(picture: Locator): Locator {
  return picture.locator('[data-part="picture-loading"]').first();
}

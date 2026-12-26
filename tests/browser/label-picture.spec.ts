import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { holdPictures } from '#tests/browser/helpers/hold-pictures';
import { openPhoto, pageGallery, photoButton } from '#tests/browser/helpers/label-gallery';
import { settlePage, withoutMotion } from '#tests/browser/helpers/motion';
import { photoRatio, TALL_RATIO } from '#tests/browser/helpers/photo-ratio';
import { expectNoteInCorner } from '#tests/browser/helpers/picture-note';
import {
  desktopViewport,
  laptopViewport,
  narrowPhoneViewport,
  phoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';
import { expectWholeProduct, products } from '#tests/browser/helpers/whole-product';

const CARD_BORDERS_IN_PIXELS = 4;
const EDGE_IN_PIXELS = 1;
const LARGEST_GAP_IN_PIXELS = 16;
const PHOTO_RATIO = 1.09;
const SMALLEST_SHOWN_SHARE = 0.7;
const TALLEST_NOTES_IN_PIXELS = 150;
const labels = [
  { name: 'Kit Maternal', slug: 'kit-maternal' },
  { name: 'Adesivo vinil', slug: 'adesivo-de-vinil' },
  { name: 'Chaveiro', slug: 'chaveiro' },
  { name: 'Cartela avulsa', slug: 'cartela-avulsa' },
  { name: 'Cartela avulsa mista', slug: 'cartela-avulsa-mista' },
];
const kitSlugs = ['kit-maternal', 'kit-basico', 'kit-ideal', 'kit-completo'];
const sheetPaths = ['/catalogo/cartela-avulsa', '/catalogo/cartela-avulsa-mista'];

test.use(withoutMotion);

for (const { name, slug } of labels) {
  test(`the cards of ${slug} end together and its picture carries the note @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(desktopViewport);
    await page.goto(`/catalogo/${slug}`);
    await expect(noteOf(page)).toHaveText(copy.text.illustrativePictureLabel);
    const contents = await boxOf(page.locator('[data-part="label-contents"]'));
    const order = await boxOf(page.locator('[data-part="label-order-link"]'));
    const difference = contents.y + contents.height - order.y - order.height;
    expect(Math.abs(difference)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
  });

  for (const viewport of [desktopViewport, phoneViewport]) {
    test(`the picture of ${slug} opens at its final size at ${String(viewport.width)} pixels @no-tablet`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(`/catalogo/${slug}`);
      const allow = await holdPictures(page);
      await openPhoto(page);
      const dialog = page.getByRole('dialog', { exact: true, name });
      const frame = dialog.locator('[data-part="gallery-frame"]');
      await settlePage(page);
      const { height: dialogHeight } = await boxOf(dialog);
      const { height: frameHeight } = await boxOf(frame);
      allow();
      await expect(frame).not.toHaveAttribute('data-loading');
      await expectHeight(dialog, dialogHeight);
      await expectHeight(frame, frameHeight);
      await expect(frame).toBeInViewport({ ratio: 1 });
      const { width: dialogWidth } = await boxOf(
        frame.locator('[data-part="school-label-picture"]'),
      );
      const { width: pageWidth } = await boxOf(
        page.locator('[data-part="school-label-picture"]').first(),
      );
      expect(dialogWidth).toBeGreaterThan(pageWidth);
    });
  }
}

for (const viewport of [desktopViewport, phoneViewport]) {
  test(`the note sits in the corner of the picture of every page at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const { slug } of labels) {
      await page.goto(`/catalogo/${slug}`);
      await expectNoteInCorner(noteOf(page));
    }
  });

  test(`the picture opens with no outline and Tab shows a whole one at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/catalogo/kit-basico');
    await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
    await photoButton(pageGallery(page)).press('Enter');
    const dialog = page.getByRole('dialog');
    const close = dialog.getByRole('button', { name: copy.text.closeButton });
    await expect(dialog).toBeFocused();
    await expect(dialog).toHaveCSS('outline-style', 'none');
    await expect(close).toHaveCSS('outline-style', 'none');
    await close.focus();
    await expect(close).toHaveCSS('outline-style', 'solid');
    expect(await close.evaluate(outlineReach)).toBeLessThanOrEqual(0);
  });
}

for (const slug of kitSlugs) {
  test(`the tall photo of ${slug} fills its card down to its line and the thumbnails on a wide screen @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(desktopViewport);
    await page.goto(`/catalogo/${slug}`);
    const contents = page.locator('[data-part="label-contents"]');
    const card = await boxOf(contents);
    const picture = page.locator('[data-part="school-label-picture"]').first();
    await expect.poll(() => photoRatio(picture)).toBeGreaterThan(TALL_RATIO);
    const { height, width } = await boxOf(picture);
    const thumbnails = await boxOf(contents.locator('[data-part="gallery-thumbnails"]'));
    const line = await boxOf(contents.locator('[data-part="gallery-hint"]'));
    expect(card.height - height - line.height - thumbnails.height).toBeLessThanOrEqual(
      CARD_BORDERS_IN_PIXELS,
    );
    expect(card.width - width).toBeLessThanOrEqual(CARD_BORDERS_IN_PIXELS);
  });

  test(`a small laptop gives the photo of ${slug} the shape of the photos of its uses @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(laptopViewport);
    await page.goto(`/catalogo/${slug}`);
    const picture = page.locator('[data-part="school-label-picture"]').first();
    const { height, width } = await boxOf(picture);
    expect(height / width).toBeCloseTo(PHOTO_RATIO, 1);
    const shownShare = async (): Promise<number> => {
      const ratio = (await photoRatio(picture)) / PHOTO_RATIO;
      return Math.min(ratio, 1 / ratio);
    };
    await expect.poll(shownShare).toBeGreaterThan(SMALLEST_SHOWN_SHARE);
  });
}

test('a pencil writes in the place of a picture that is still loading', async ({ page }) => {
  const allow = await holdPictures(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/catalogo/kit-maternal', { waitUntil: 'domcontentloaded' });
  const gallery = await openPhoto(page);
  const frame = gallery.locator('[data-part="gallery-frame"]');
  await expect(frame).toHaveAttribute('data-loading');
  await expect(frame.getByText(copy.text.pictureLoading)).toBeVisible();
  allow();
  await expect(frame).not.toHaveAttribute('data-loading');
  await expect(frame.getByText(copy.text.pictureLoading)).toBeHidden();
});

for (const viewport of [desktopViewport, phoneViewport, tabletViewport]) {
  test(`the pictures of the two sheets share one size at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    const heights: number[] = [];
    for (const path of sheetPaths) {
      await page.goto(path);
      const picture = await boxOf(page.locator('[data-part="school-label-picture"]').first());
      heights.push(picture.height);
    }
    const [plainHeight = 0, mixedHeight = 0] = heights;
    expect(plainHeight).toBeGreaterThan(0);
    expect(Math.abs(plainHeight - mixedHeight)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
  });
}

for (const path of sheetPaths) {
  test(`the notice stands between the notes and the total on ${path} @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(desktopViewport);
    await page.goto(path);
    const notice = await boxOf(
      page.locator('[data-part="sheet-notice"]').filter({ visible: true }),
    );
    const notes = await boxOf(page.locator('[name="person-notes"]'));
    const approval = await boxOf(page.getByText(copy.text.artApprovalNote));
    const total = await boxOf(page.locator('[data-part="order-total"]'));
    expect(notice.x).toBe(notes.x);
    expect(notice.width).toBe(notes.width);
    expect(approval.y).toBeGreaterThan(notes.y + notes.height);
    expect(notice.y).toBeGreaterThan(approval.y + approval.height);
    expect(notice.y + notice.height).toBeLessThan(total.y);
  });
}

for (const { slug } of labels) {
  test(`the fields of ${slug} fill their column down to the total @no-tablet`, async ({ page }) => {
    await page.setViewportSize(desktopViewport);
    await page.goto(`/catalogo/${slug}`);
    const contents = await boxOf(page.locator('[data-part="label-contents"]'));
    const texts = page.locator('[data-part="sheet-notice"]').filter({ visible: true });
    const last = texts.or(page.getByText(copy.text.artApprovalNote)).last();
    const end = await boxOf(last);
    const total = await boxOf(page.locator('[data-part="order-total"]'));
    expect(end.x).toBeGreaterThan(contents.x + contents.width);
    expect(total.y - end.y - end.height).toBeLessThanOrEqual(LARGEST_GAP_IN_PIXELS);
  });
}

test('the notice of a sheet has no card of its own and the notes keep their size @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const path of sheetPaths) {
    await page.goto(path);
    const notes = await boxOf(page.locator('[name="person-notes"]'));
    expect(notes.height).toBeLessThanOrEqual(TALLEST_NOTES_IN_PIXELS);
  }
  await page.goto('/catalogo/cartela-avulsa');
  const notice = page.locator('[data-part="sheet-notice"]').filter({ visible: true });
  await expect(notice).toHaveCSS('border-style', 'none');
  await expect(notice).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

for (const { area, slug } of products) {
  for (const viewport of [
    narrowPhoneViewport,
    phoneViewport,
    tabletViewport,
    laptopViewport,
    desktopViewport,
  ]) {
    test(`the page of ${slug} shows the whole product at ${String(viewport.width)} pixels @no-tablet`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(`/catalogo/${slug}`);
      await expectWholeProduct(page.locator('[data-part="label-contents"]'), area);
    });
  }
}

async function expectHeight(part: Locator, height: number): Promise<void> {
  const box = await boxOf(part);
  expect(Math.abs(box.height - height)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
}

function noteOf(page: Page): Locator {
  return page.locator('[data-part="picture-note"]').filter({ visible: true });
}

function outlineReach(element: Element): number {
  const { outlineOffset, outlineWidth } = getComputedStyle(element);
  return Number(outlineOffset.replace('px', '')) + Number(outlineWidth.replace('px', ''));
}

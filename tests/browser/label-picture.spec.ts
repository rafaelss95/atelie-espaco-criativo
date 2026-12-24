import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { settlePage } from '#tests/browser/helpers/motion';
import { photoRatio, TALL_RATIO } from '#tests/browser/helpers/photo-ratio';
import { expectNoteInCorner } from '#tests/browser/helpers/picture-note';
import { ThemeName, tokenColor } from '#tests/browser/helpers/themes';
import {
  desktopViewport,
  laptopViewport,
  narrowPhoneViewport,
  phoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const CARD_BORDERS_IN_PIXELS = 4;
const EDGE_IN_PIXELS = 1;
const MIDDLE_IN_PIXELS = 3;
const TALLEST_NOTES_IN_PIXELS = 130;
const cutouts = [
  { pictureName: 'keychain', slug: 'chaveiro' },
  { pictureName: 'vinyl-sticker', slug: 'adesivo-de-vinil' },
];
const labels = [
  { name: 'Kit Maternal', slug: 'kit-maternal' },
  { name: 'Adesivo vinil', slug: 'adesivo-de-vinil' },
  { name: 'Chaveiro', slug: 'chaveiro' },
  { name: 'Cartela avulsa', slug: 'cartela-avulsa' },
  { name: 'Cartela avulsa mista', slug: 'cartela-avulsa-mista' },
];
const kitSlugs = ['kit-maternal', 'kit-basico', 'kit-ideal', 'kit-completo'];
const sheetPaths = ['/etiquetas/cartela-avulsa', '/etiquetas/cartela-avulsa-mista'];

for (const { name, slug } of labels) {
  test(`the cards of ${slug} end together and its picture carries the note`, async ({ page }) => {
    await page.setViewportSize(desktopViewport);
    await page.goto(`/etiquetas/${slug}`);
    await expect(noteOf(page)).toHaveText(copy.text.illustrativePictureLabel);
    const contents = await boxOf(page.locator('[data-part="label-contents"]'));
    const order = await boxOf(page.locator('[data-part="label-order-link"]'));
    const difference = contents.y + contents.height - order.y - order.height;
    expect(Math.abs(difference)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
  });

  for (const viewport of [desktopViewport, phoneViewport]) {
    test(`the picture of ${slug} opens at its final size at ${String(viewport.width)} pixels`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(`/etiquetas/${slug}`);
      const allow = await holdPictures(page);
      await page.getByRole('button', { description: copy.text.enlargePictureLabel }).click();
      const overlay = page.getByRole('dialog', { exact: true, name });
      const frame = overlay.locator('[data-part="picture-frame"]');
      await settlePage(page);
      const { height: overlayHeight } = await boxOf(overlay);
      const { height: frameHeight } = await boxOf(frame);
      allow();
      await expect(frame).not.toHaveAttribute('data-loading');
      await expectHeight(overlay, overlayHeight);
      await expectHeight(frame, frameHeight);
      await expect(frame).toBeInViewport({ ratio: 1 });
      const { width: overlayWidth } = await boxOf(overlay.getByRole('img'));
      const { width: pageWidth } = await boxOf(
        page.locator('[data-part="school-label-picture"]').first(),
      );
      expect(overlayWidth).toBeGreaterThan(pageWidth);
    });
  }
}

for (const viewport of [desktopViewport, phoneViewport]) {
  test(`the note sits in the corner of the picture of every page at ${String(viewport.width)} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const { slug } of labels) {
      await page.goto(`/etiquetas/${slug}`);
      await expectNoteInCorner(noteOf(page));
    }
  });

  test(`the picture opens with no outline and Tab shows a whole one at ${String(viewport.width)} pixels @safari`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/etiquetas/kit-basico');
    await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
    await page.getByRole('button', { description: copy.text.enlargePictureLabel }).press('Enter');
    const overlay = page.getByRole('dialog');
    const close = overlay.getByRole('button', { name: copy.text.closeButton });
    await expect(overlay).toBeFocused();
    await expect(overlay).toHaveCSS('outline-style', 'none');
    await expect(close).toHaveCSS('outline-style', 'none');
    await close.focus();
    await expect(close).toHaveCSS('outline-style', 'solid');
    expect(await close.evaluate(outlineReach)).toBeLessThanOrEqual(0);
  });
}

for (const slug of kitSlugs) {
  test(`the tall photo of ${slug} fills its card on a wide screen`, async ({ page }) => {
    await page.setViewportSize(desktopViewport);
    await page.goto(`/etiquetas/${slug}`);
    const card = await boxOf(page.locator('[data-part="label-contents"]'));
    const picture = page.locator('[data-part="school-label-picture"]').first();
    await expect.poll(() => photoRatio(picture)).toBeGreaterThan(TALL_RATIO);
    const { height, width } = await boxOf(picture);
    expect(card.height - height).toBeLessThanOrEqual(CARD_BORDERS_IN_PIXELS);
    expect(card.width - width).toBeLessThanOrEqual(CARD_BORDERS_IN_PIXELS);
  });

  test(`a small laptop shows the whole photo of ${slug}`, async ({ page }) => {
    await page.setViewportSize(laptopViewport);
    await page.goto(`/etiquetas/${slug}`);
    const picture = page.locator('[data-part="school-label-picture"]').first();
    const { height, width } = await boxOf(picture);
    await expect.poll(() => photoRatio(picture)).toBeCloseTo(height / width, 1);
  });
}

test('a heart beats in the place of a picture that is still loading', async ({ page }) => {
  const allow = await holdPictures(page);
  await page.goto('/etiquetas/kit-maternal', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { description: copy.text.enlargePictureLabel }).click();
  const frame = page.getByRole('dialog').locator('[data-part="picture-frame"]');
  await expect(frame).toHaveAttribute('data-loading');
  await expect(frame.locator('svg')).toBeVisible();
  allow();
  await expect(frame).not.toHaveAttribute('data-loading');
  await expect(frame.locator('svg')).toBeHidden();
});

for (const viewport of [desktopViewport, phoneViewport, tabletViewport]) {
  test(`the pictures of the two sheets share one size at ${String(viewport.width)} pixels`, async ({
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
  test(`the notice sits in the middle of the room below the picture on ${path}`, async ({
    page,
  }) => {
    await page.setViewportSize(desktopViewport);
    await page.goto(path);
    const contents = page.locator('[data-part="label-contents"]');
    const card = await boxOf(contents);
    const notice = await boxOf(contents.locator('[data-part="sheet-notice"]'));
    const picture = await boxOf(contents.locator('[data-part="school-label-picture"]').first());
    const above = notice.y - picture.y - picture.height;
    const below = card.y + card.height - notice.y - notice.height;
    expect(above).toBeGreaterThan(MIDDLE_IN_PIXELS);
    expect(Math.abs(above - below)).toBeLessThanOrEqual(MIDDLE_IN_PIXELS);
  });
}

test('the notice of a sheet has no card of its own and the notes keep their size', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const slug of ['cartela-avulsa', 'cartela-avulsa-mista', 'kit-maternal']) {
    await page.goto(`/etiquetas/${slug}`);
    const notes = await boxOf(page.locator('[name="person-notes"]'));
    expect(notes.height).toBeLessThanOrEqual(TALLEST_NOTES_IN_PIXELS);
  }
  await page.goto('/etiquetas/cartela-avulsa');
  const notice = page.locator('[data-part="sheet-notice"]').filter({ visible: true });
  await expect(notice).toHaveCSS('border-style', 'none');
  await expect(notice).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

for (const { pictureName, slug } of cutouts) {
  for (const viewport of [narrowPhoneViewport, phoneViewport, tabletViewport]) {
    test(`the note of ${slug} stays below its cutout at ${String(viewport.width)} pixels`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(`/etiquetas/${slug}`);
      const note = await boxOf(noteOf(page));
      const picture = await boxOf(page.locator(`[data-picture="${pictureName}"]`).first());
      expect(picture.y + picture.height - note.y).toBeLessThanOrEqual(EDGE_IN_PIXELS);
    });
  }

  test(`the cutout of ${slug} is never cropped`, async ({ page }) => {
    for (const path of ['/', `/etiquetas/${slug}`]) {
      await page.goto(path);
      const picture = page.locator(`[data-picture="${pictureName}"]`).first();
      await expect(picture, path).toHaveCSS('object-fit', 'contain');
    }
  });

  for (const theme of Object.values(ThemeName)) {
    test(`the color of the card runs behind the cutout of ${slug} in the ${theme} theme`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: theme });
      for (const path of ['/', `/etiquetas/${slug}`]) {
        await page.goto(path);
        const surface = await tokenColor(page, '--color-surface');
        const backdrops = page
          .locator('[data-cutout]')
          .filter({ has: page.locator(`[data-picture="${pictureName}"]`) });
        await expect(backdrops).not.toHaveCount(0);
        for (const backdrop of await backdrops.all()) {
          await expect(backdrop, path).toHaveCSS('background-color', surface);
        }
      }
    });
  }
}

async function expectHeight(part: Locator, height: number): Promise<void> {
  const box = await boxOf(part);
  expect(Math.abs(box.height - height)).toBeLessThanOrEqual(EDGE_IN_PIXELS);
}

async function holdPictures(page: Page): Promise<() => void> {
  const { promise: permission, resolve } = Promise.withResolvers<boolean>();
  await page.route(/\.(?:avif|webp)$/u, async (route) => {
    await permission;
    await route.continue();
  });
  return () => {
    resolve(true);
  };
}

function noteOf(page: Page): Locator {
  return page.locator('[data-part="picture-note"]').filter({ visible: true });
}

function outlineReach(element: Element): number {
  const { outlineOffset, outlineWidth } = getComputedStyle(element);
  return Number(outlineOffset.replace('px', '')) + Number(outlineWidth.replace('px', ''));
}

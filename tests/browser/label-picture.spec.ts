import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { settlePage } from '#tests/browser/helpers/motion';
import { desktopViewport, phoneViewport } from '#tests/browser/helpers/viewports';

const EDGE_IN_PIXELS = 1;
const TALLEST_NOTES_IN_PIXELS = 130;
const labels = [
  { name: 'Kit Maternal', slug: 'kit-maternal' },
  { name: 'Adesivo vinil', slug: 'adesivo-de-vinil' },
  { name: 'Chaveiro', slug: 'chaveiro' },
  { name: 'Cartela avulsa', slug: 'cartela-avulsa' },
  { name: 'Cartela avulsa mista', slug: 'cartela-avulsa-mista' },
  { name: 'Coleção Aluninhos', slug: 'colecao-aluninhos' },
];

for (const { name, slug } of labels) {
  test(`the cards of ${slug} end together and its picture carries the note`, async ({ page }) => {
    await page.setViewportSize(desktopViewport);
    await page.goto(`/etiquetas/${slug}`);
    await expect(page.locator('[data-part="picture-note"]')).toHaveText(
      copy.text.illustrativePictureLabel,
    );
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
      await expect(overlay.getByRole('img')).toBeInViewport({ ratio: 1 });
      const { width: overlayWidth } = await boxOf(overlay.getByRole('img'));
      const { width: pageWidth } = await boxOf(
        page.locator('[data-part="school-label-picture"]').first(),
      );
      expect(overlayWidth).toBeGreaterThan(pageWidth);
    });
  }
}

for (const viewport of [desktopViewport, phoneViewport]) {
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

test('the scenes of the keychain and the sticker fill their cards', async ({ page }) => {
  await page.goto('/');
  for (const name of ['keychain', 'vinyl-sticker']) {
    const picture = page.locator(`[data-picture="${name}"]`);
    await expect(picture).toHaveCSS('object-fit', 'cover');
  }
});

test('the note never covers the drawing of the students', async ({ page }) => {
  await page.goto('/etiquetas/colecao-aluninhos');
  const note = await boxOf(page.locator('[data-part="picture-note"]'));
  const picture = await boxOf(page.locator('[data-part="school-label-picture"]').first());
  expect(note.y).toBeGreaterThanOrEqual(picture.y + picture.height - EDGE_IN_PIXELS);
});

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

function outlineReach(element: Element): number {
  const { outlineOffset, outlineWidth } = getComputedStyle(element);
  return Number(outlineOffset.replace('px', '')) + Number(outlineWidth.replace('px', ''));
}

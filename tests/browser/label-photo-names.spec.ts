import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy, labelUsesNote } from '#source/copy';
import { boxesOf, boxOf } from '#tests/browser/helpers/boxes';
import {
  choicesOf,
  expectLabels,
  expectPhoto,
  expectWholeLabels,
  kitViews,
  openGalleryWithoutMotion,
  openPhoto,
  pageGallery,
  shownSlide,
  visitPhotos,
} from '#tests/browser/helpers/label-gallery';
import { crowdedOrder, fillOrder } from '#tests/browser/helpers/order-fields';
import {
  desktopViewport,
  laptopViewport,
  narrowPhoneViewport,
  phoneViewport,
} from '#tests/browser/helpers/viewports';

const KIT_PATH = '/catalogo/kit-basico';
const NARROWEST_SHARE = 3;
const SHEET_PATH = '/catalogo/cartela-avulsa';
const THEME_WORD_COUNT = 3;
const items = [
  { labelCount: 8, path: '/catalogo/adesivo-de-vinil' },
  { labelCount: 18, path: SHEET_PATH },
  { labelCount: 18, path: '/catalogo/cartela-avulsa-mista' },
  { labelCount: 6, path: '/catalogo/chaveiro' },
  { labelCount: 18, path: KIT_PATH },
];

for (const { labelCount, path } of items) {
  test(`every label in the photos of ${path} takes the order while it is written @safari`, async ({
    page,
  }) => {
    await page.goto(path);
    const gallery = pageGallery(page);
    await expectLabels(gallery, labelCount, /^NomeTurma$/u);
    await fillOrder(page, { name: 'Ana Clara', schoolClass: '2º B' });
    await expectLabels(gallery, labelCount, /^Ana ?Clara2º B$/u);
    await fillOrder(page, { name: 'Ana', schoolClass: '' });
    await expectLabels(gallery, labelCount, /^AnaTurma$/u);
    await fillOrder(page, { name: '', schoolClass: 'Jardim' });
    await expectLabels(gallery, labelCount, /^NomeJardim$/u);
    const enlarged = await openPhoto(page);
    await expectLabels(enlarged, labelCount, /^NomeJardim$/u);
  });
}

for (const { path, view } of [
  { path: '/catalogo/adesivo-de-vinil', view: 'mesa' },
  { path: SHEET_PATH, view: 'pequenas' },
  { path: '/catalogo/cartela-avulsa-mista', view: 'mesa' },
  { path: '/catalogo/chaveiro', view: 'mesa' },
  { path: KIT_PATH, view: 'mesa' },
]) {
  test(`writing brings a photo of ${path} with the words, only once @safari`, async ({ page }) => {
    await page.goto(path);
    const gallery = pageGallery(page);
    const input = page.locator('[name="person-name"]');
    await expectPhoto(gallery, '');
    await input.pressSequentially('A');
    await expectPhoto(gallery, view);
    await expect(input).toBeFocused();
    await expectWrittenPhoto(gallery, 'ATurma');
    await choicesOf(gallery).first().click();
    await expectPhoto(gallery, '');
    await input.pressSequentially('B');
    await expectPhoto(gallery, '');
  });
}

for (const viewport of [desktopViewport, laptopViewport, phoneViewport]) {
  test(`writing the class brings a photo with the words at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    const gallery = pageGallery(page);
    await expectPhoto(gallery, '');
    await page.locator('[name="person-class"]').pressSequentially('A');
    await expectPhoto(gallery, 'mesa');
    await expectWrittenPhoto(gallery, 'NomeA');
  });
}

test('writing brings the photo of the size chosen in the order', async ({ page }) => {
  await page.goto(SHEET_PATH);
  const gallery = pageGallery(page);
  await page.getByRole('radio', { name: /^G /u }).check();
  await expectPhoto(gallery, 'grandes');
  await choicesOf(gallery).first().click();
  await expectPhoto(gallery, '');
  await page.locator('[name="person-name"]').pressSequentially('A');
  await expectPhoto(gallery, 'grandes');
  await expectWrittenPhoto(gallery, 'ATurma');
});

test('writing leaves the photo that the visitor chose @no-tablet', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await choicesOf(gallery).last().click();
  await expectPhoto(gallery, 'grandes');
  await page.locator('[name="person-name"]').pressSequentially('A');
  await expectPhoto(gallery, 'grandes');
});

test('words that no label shows leave the photo of the item @no-tablet', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(KIT_PATH);
  await page.locator('[name="label-theme"]').pressSequentially('A');
  await page.locator('[name="person-notes"]').pressSequentially('A');
  await expectPhoto(pageGallery(page), '');
});

test('an enlarged use asks for the name until the order has it, then says that the art is an example', async ({
  page,
}) => {
  await page.goto(`${KIT_PATH}?foto=medias`);
  const text = page.getByRole('dialog').locator('[data-part="gallery-text"][data-current]');
  await expect(text.getByText(copy.text.labelUsesNameHint)).toBeVisible();
  await expect(text.locator('[data-part="gallery-note"]')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(text).toBeHidden();
  await fillOrder(page, { name: 'Ana', schoolClass: '', theme: 'Sereia' });
  await openPhoto(page);
  await expect(text.getByText(labelUsesNote('Sereia'))).toBeVisible();
  await expect(text.getByText(copy.text.labelUsesNameHint)).toBeHidden();
});

test('the enlarged photo of the item says that the art is an example, with or without a name', async ({
  page,
}) => {
  await page.goto(`${KIT_PATH}?foto`);
  const text = page.getByRole('dialog').locator('[data-part="gallery-text"][data-current]');
  await expect(text.getByText(labelUsesNote(''))).toBeVisible();
  await expect(text.getByText(copy.text.labelUsesNameHint)).toHaveCount(0);
});

for (const { hidden, shown, viewport } of [
  {
    hidden: copy.text.labelPhotoNamesAbove,
    shown: copy.text.labelPhotoNamesBeside,
    viewport: desktopViewport,
  },
  {
    hidden: copy.text.labelPhotoNamesBeside,
    shown: copy.text.labelPhotoNamesAbove,
    viewport: phoneViewport,
  },
]) {
  test(`the form tells where the name shows at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    const form = page.locator('[data-part="label-form"]');
    await expect(form.getByText(shown)).toBeVisible();
    await expect(form.getByText(hidden)).toBeHidden();
  });
}

test('a name with marks of a page stays a text in the photos', async ({ page }) => {
  await page.goto(KIT_PATH);
  await fillOrder(page, { name: '<b>Ana</b>', schoolClass: '' });
  const gallery = pageGallery(page);
  await choicesOf(gallery).nth(1).click();
  const label = shownSlide(gallery).locator('[data-part="label-use-name"]').first();
  await expect(label).toHaveText('<b>Ana</b>Turma');
});

for (const viewport of [desktopViewport, narrowPhoneViewport, phoneViewport]) {
  test(`a long order stays on its labels at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await openGalleryWithoutMotion(page, KIT_PATH, viewport);
    await fillOrder(page, { ...crowdedOrder, theme: 'Superheróis'.repeat(THEME_WORD_COUNT) });
    const gallery = pageGallery(page);
    await visitPhotos(gallery, kitViews, async () => {
      await expectWholeLabels(gallery);
      await expectNarrowNames(gallery);
    });
  });
}

async function expectNarrowNames(gallery: Locator): Promise<void> {
  const slide = shownSlide(gallery);
  const { width: photoWidth } = await boxOf(slide.locator('[data-part="gallery-photo"]'));
  for (const { width } of await boxesOf(slide.locator('[data-part="label-use-name"]'))) {
    expect(width).toBeLessThan(photoWidth / NARROWEST_SHARE);
  }
}

async function expectWrittenPhoto(gallery: Locator, text: string): Promise<void> {
  const label = shownSlide(gallery).locator('[data-part="label-use-name"]').first();
  await expect(label).toHaveText(text);
}

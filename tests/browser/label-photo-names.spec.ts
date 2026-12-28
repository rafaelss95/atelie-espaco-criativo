import type { APIRequestContext, Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy, labelUsesNote } from '#source/copy';
import { boxesOf, boxOf } from '#tests/browser/helpers/boxes';
import { holdFiles } from '#tests/browser/helpers/hold-files';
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
} from '#tests/browser/helpers/item-gallery';
import {
  expectLetteredPicture,
  expectLettersInPlace,
  letteredPictureOf,
} from '#tests/browser/helpers/lettered-picture';
import { settlePage } from '#tests/browser/helpers/motion';
import { crowdedOrder, fillOrder } from '#tests/browser/helpers/order-fields';
import {
  desktopViewport,
  laptopViewport,
  narrowPhoneViewport,
  phoneViewport,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const KIT_PATH = '/catalogo/kit-basico';
const LABEL_FONT_PATTERN = /font-family:Chewy[^}]*?(?<file>[\da-f]+)\.woff2/u;
const NARROWEST_SHARE = 3;
const SHEET_PATH = '/catalogo/cartela-avulsa';
const THEME_WORD_COUNT = 3;
const items = [
  { example: 'Helena3ª série A', labelCount: 8, path: '/catalogo/adesivo-de-vinil' },
  { example: 'Matheus ?Oliveira3ª "B"', labelCount: 18, path: SHEET_PATH },
  {
    example: 'Antônio ?Bernardo ?LimaJardim 2 A',
    labelCount: 18,
    path: '/catalogo/cartela-avulsa-mista',
    school: 'Escola mamãe coruja',
  },
  { example: 'Helena3ª série A', labelCount: 6, path: '/catalogo/chaveiro' },
  { example: 'Maria ?FlorJardim 1', labelCount: 18, path: KIT_PATH },
  {
    example: 'MARIA ?CLARA ?LIMA ?FELIX1º ESTÁGIO - A',
    labelCount: 18,
    path: '/catalogo/kit-completo',
    school: 'COLÉGIO GUIA - MAMÃE',
  },
  { example: 'Enzo ?Santiago2º PERÍODO', labelCount: 18, path: '/catalogo/kit-ideal' },
  { example: 'RAVI ?BARBOSAMaternal', labelCount: 18, path: '/catalogo/kit-maternal' },
];
const itemPaths = items.map(({ path }) => path);
const order = { name: 'Ana', schoolClass: '2º B' };

test('a label font that comes late leaves no name in the size of another font @safari', async ({
  page,
  request,
}) => {
  const release = await holdFiles(page, await labelFontOf(request));
  await page.goto(KIT_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
  await fillOrder(page, crowdedOrder);
  const early = await sizesOf(page);
  release();
  await expect.poll(() => sizesOf(page)).not.toStrictEqual(early);
  const late = await sizesOf(page);
  await fillOrder(page, { ...crowdedOrder, name: '' });
  await fillOrder(page, crowdedOrder);
  expect(late).toStrictEqual(await sizesOf(page));
});

for (const { example, labelCount, path, school = '' } of items) {
  const wordsOf = (words: string, flags = 'iu'): RegExp => new RegExp(`^${words}${school}$`, flags);

  test(`every photo of ${path} shows the words of the first one while the order has none @safari`, async ({
    page,
  }) => {
    await page.goto(path);
    const gallery = pageGallery(page);
    await expectLabels(gallery, labelCount, wordsOf(example, 'u'));
    await fillOrder(page, order);
    await expectLabels(gallery, labelCount, wordsOf('Ana2º B'));
    await fillOrder(page, { name: '', schoolClass: '' });
    await expectLabels(gallery, labelCount, wordsOf(example, 'u'));
    await expectLabels(await openPhoto(page), labelCount, wordsOf(example, 'u'));
  });

  test(`every label in the photos of ${path} takes the order while it is written @safari`, async ({
    page,
  }) => {
    await page.goto(path);
    const gallery = pageGallery(page);
    await fillOrder(page, { name: 'Ana Clara', schoolClass: '2º B' });
    await expectLabels(gallery, labelCount, wordsOf('Ana ?Clara2º B'));
    await fillOrder(page, { name: 'Ana', schoolClass: '' });
    await expectLabels(gallery, labelCount, wordsOf('AnaTurma'));
    await fillOrder(page, { name: '', schoolClass: 'Jardim' });
    await expectLabels(gallery, labelCount, wordsOf('NomeJardim'));
    const enlarged = await openPhoto(page);
    await expectLabels(enlarged, labelCount, wordsOf('NomeJardim'));
  });
}

for (const path of itemPaths) {
  test(`the first photo of ${path} takes the order while it is written @safari`, async ({
    page,
  }) => {
    await page.goto(path);
    const gallery = pageGallery(page);
    const name = page.locator('[name="person-name"]');
    await expect(letteredPictureOf(gallery)).toBeHidden();
    await name.pressSequentially('Ana');
    await expect(name).toBeFocused();
    await expectPhoto(gallery, '');
    await expectLetteredPicture(gallery, { name: 'Ana', schoolClass: 'Turma' });
    await page.locator('[name="person-class"]').pressSequentially('2º B');
    await expectPhoto(gallery, '');
    await expectLetteredPicture(gallery, order);
    await expectLetteredPicture(await openPhoto(page), order);
  });
}

for (const viewport of [desktopViewport, laptopViewport, phoneViewport]) {
  test(`the class alone shows in the first photo at ${String(viewport.width)} pixels @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    await page.locator('[name="person-class"]').pressSequentially('A');
    const gallery = pageGallery(page);
    await expectPhoto(gallery, '');
    await expectLetteredPicture(gallery, { name: 'Nome', schoolClass: 'A' });
  });
}

test('the first photo goes back to its own names when the order loses its words', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await fillOrder(page, order);
  await expectLetteredPicture(gallery, order);
  await fillOrder(page, { name: '', schoolClass: '' });
  await expect(letteredPictureOf(gallery)).not.toHaveAttribute('data-shown');
  await expect(letteredPictureOf(gallery)).toHaveCSS('opacity', '0');
});

test('the photo with no names waits for the writing', async ({ page }) => {
  const files: string[] = [];
  await page.goto(KIT_PATH);
  await settlePage(page);
  page.on('request', (request) => {
    files.push(request.resourceType());
  });
  await expect(letteredPictureOf(pageGallery(page))).toBeHidden();
  await page.locator('[name="person-name"]').focus();
  await expect.poll(() => files).toContain('image');
  await expect(letteredPictureOf(pageGallery(page))).not.toHaveAttribute('data-shown');
});

test('writing leaves the photo that the visitor chose', async ({ page }) => {
  await page.goto(SHEET_PATH);
  const gallery = pageGallery(page);
  await choicesOf(gallery).last().click();
  await expectPhoto(gallery, 'grandes');
  await page.locator('[name="person-name"]').pressSequentially('A');
  await expectPhoto(gallery, 'grandes');
  await choicesOf(gallery).first().click();
  await expectPhoto(gallery, '');
  await expectLetteredPicture(gallery, { name: 'A', schoolClass: 'Turma' });
});

test('words that no label shows leave the photo of the item as it is @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(KIT_PATH);
  await page.locator('[name="label-theme"]').pressSequentially('A');
  await page.locator('[name="person-notes"]').pressSequentially('A');
  await expectPhoto(pageGallery(page), '');
  await expect(letteredPictureOf(pageGallery(page))).toBeHidden();
});

for (const viewport of [desktopViewport, phoneViewport, tabletViewport]) {
  for (const path of itemPaths) {
    test(`the letters stay on the labels of ${path} at ${String(viewport.width)} pixels @no-tablet`, async ({
      page,
    }) => {
      const gallery = await openGalleryWithoutMotion(page, path, viewport);
      await fillOrder(page, order);
      await expectLetteredPicture(gallery, order);
      await expectLettersInPlace(gallery);
      const enlarged = await openPhoto(page);
      await expectLetteredPicture(enlarged, order);
      await expectLettersInPlace(enlarged);
    });
  }
}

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
    const form = page.locator('[data-part="item-form"]');
    await expect(form.getByText(shown)).toBeVisible();
    await expect(form.getByText(hidden)).toBeHidden();
  });
}

test('the school of the order stays out of every photo', async ({ page }) => {
  await page.goto('/catalogo/cartela-avulsa-mista');
  const names = page.locator('[data-part="item-use-name"]');
  const words = await names.allTextContents();
  await page.locator('[name="person-school"]').fill('Colégio Sol');
  await page.locator('[name="person-class"]').focus();
  await expect(letteredPictureOf(pageGallery(page))).not.toHaveAttribute('data-shown');
  expect(await names.allTextContents()).toStrictEqual(words);
  await expect(pageGallery(page)).not.toContainText('Colégio Sol');
});

test('a name with marks of a page stays a text in the photos', async ({ page }) => {
  await page.goto(KIT_PATH);
  await fillOrder(page, { name: '<b>Ana</b>', schoolClass: '' });
  const gallery = pageGallery(page);
  await choicesOf(gallery).nth(1).click();
  const label = shownSlide(gallery).locator('[data-part="item-use-name"]').first();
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
  for (const { width } of await boxesOf(slide.locator('[data-part="item-use-name"]'))) {
    expect(width).toBeLessThan(photoWidth / NARROWEST_SHARE);
  }
}

async function labelFontOf(request: APIRequestContext): Promise<RegExp> {
  const response = await request.get(KIT_PATH);
  const file = LABEL_FONT_PATTERN.exec(await response.text())?.groups?.file ?? '';
  expect(file).not.toBe('');
  return new RegExp(file, 'u');
}

async function sizesOf(page: Page): Promise<ReadonlyArray<string | null>> {
  const lines = await page.locator('[data-part="item-use-name"] text').all();
  return Promise.all(lines.map((line) => line.getAttribute('font-size')));
}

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
import {
  crowdedOrder,
  emptyOrder,
  fillOrder,
  shortOrder,
} from '#tests/browser/helpers/order-fields';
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
  {
    example: 'Helena3ª série AEscola ?Machado ?de ?Assis',
    labelCount: 8,
    path: '/catalogo/adesivo-de-vinil',
  },
  { example: 'Matheus ?Oliveira3ª "B"Colégio ?Santa ?Teresa', labelCount: 18, path: SHEET_PATH },
  {
    example: 'Antônio ?Bernardo ?LimaJardim 2 AEscola ?mamãe ?coruja',
    labelCount: 18,
    path: '/catalogo/cartela-avulsa-mista',
  },
  {
    example: 'Helena3ª série AEscola ?Machado ?de ?Assis',
    labelCount: 6,
    path: '/catalogo/chaveiro',
  },
  { example: 'Maria ?FlorJardim 1Escola ?Machado ?de ?Assis', labelCount: 18, path: KIT_PATH },
  {
    example: 'MARIA ?CLARA ?LIMA ?FELIX1º ESTÁGIO - ACOLÉGIO ?GUIA ?- ?MAMÃE',
    labelCount: 18,
    path: '/catalogo/kit-completo',
  },
  {
    example: 'Enzo ?Santiago2º PERÍODOCOLÉGIO ?SANTA ?TERESA',
    labelCount: 18,
    path: '/catalogo/kit-ideal',
  },
  {
    example: 'RAVI ?BARBOSAMaternalEscola ?Girassol',
    labelCount: 18,
    path: '/catalogo/kit-maternal',
  },
];
const itemPaths = items.map(({ path }) => path);

test('a label font that comes late leaves no name in the size of another font @safari', async ({
  page,
  request,
}) => {
  const release = await holdFiles(page, await labelFontOf(request));
  await page.goto(KIT_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('body')).toHaveAttribute('data-page-ready', 'true');
  await fillOrder(page, crowdedOrder);
  const earlySizes = await sizesOf(page);
  release();
  await expect.poll(() => sizesOf(page)).not.toStrictEqual(earlySizes);
  const lateSizes = await sizesOf(page);
  await fillOrder(page, { ...crowdedOrder, name: '' });
  await fillOrder(page, crowdedOrder);
  expect(lateSizes).toStrictEqual(await sizesOf(page));
});

for (const { example, labelCount, path } of items) {
  const examplePattern = new RegExp(`^${example}$`, 'u');

  test(`every photo of ${path} shows the words of the first one while the order has none @safari`, async ({
    page,
  }) => {
    await page.goto(path);
    const gallery = pageGallery(page);
    await expectLabels(gallery, labelCount, examplePattern);
    await fillOrder(page, shortOrder);
    await expectLabels(gallery, labelCount, /^Ana2º BGirassol$/iu);
    await fillOrder(page, emptyOrder);
    await expectLabels(gallery, labelCount, examplePattern);
    await expectLabels(await openPhoto(page), labelCount, examplePattern);
  });

  test(`every label in the photos of ${path} takes the order while it is written @safari`, async ({
    page,
  }) => {
    await page.goto(path);
    const gallery = pageGallery(page);
    await fillOrder(page, { ...shortOrder, name: 'Ana Clara' });
    await expectLabels(gallery, labelCount, /^Ana ?Clara2º BGirassol$/iu);
    await fillOrder(page, { ...emptyOrder, name: 'Ana' });
    await expectLabels(gallery, labelCount, /^AnaTurmaEscola$/iu);
    await fillOrder(page, { ...emptyOrder, schoolClass: 'Jardim' });
    await expectLabels(gallery, labelCount, /^NomeJardimEscola$/iu);
    await fillOrder(page, { ...emptyOrder, school: 'Girassol' });
    await expectLabels(gallery, labelCount, /^NomeTurmaGirassol$/iu);
    await expectLabels(await openPhoto(page), labelCount, /^NomeTurmaGirassol$/iu);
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
    await expectLetteredPicture(gallery, { name: 'Ana', school: 'Escola', schoolClass: 'Turma' });
    await page.locator('[name="person-school"]').pressSequentially('Girassol');
    await expectLetteredPicture(gallery, { ...shortOrder, schoolClass: 'Turma' });
    await page.locator('[name="person-class"]').pressSequentially('2º B');
    await expectPhoto(gallery, '');
    await expectLetteredPicture(gallery, shortOrder);
    await expectLetteredPicture(await openPhoto(page), shortOrder);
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
    await expectLetteredPicture(gallery, { name: 'Nome', school: 'Escola', schoolClass: 'A' });
  });
}

test('the first photo goes back to its own names when the order loses its words', async ({
  page,
}) => {
  await page.goto(KIT_PATH);
  const gallery = pageGallery(page);
  await fillOrder(page, shortOrder);
  await expectLetteredPicture(gallery, shortOrder);
  await fillOrder(page, emptyOrder);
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
  await expectLetteredPicture(gallery, { name: 'A', school: 'Escola', schoolClass: 'Turma' });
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
      await fillOrder(page, shortOrder);
      await expectLetteredPicture(gallery, shortOrder);
      await expectLettersInPlace(gallery);
      const enlarged = await openPhoto(page);
      await expectLetteredPicture(enlarged, shortOrder);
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
  await fillOrder(page, { ...emptyOrder, name: 'Ana', theme: 'Sereia' });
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

test('a name with marks of a page stays a text in the photos', async ({ page }) => {
  await page.goto(KIT_PATH);
  await fillOrder(page, { ...emptyOrder, name: '<b>Ana</b>' });
  const gallery = pageGallery(page);
  await choicesOf(gallery).nth(1).click();
  const label = shownSlide(gallery).locator('[data-part="item-use-name"]').first();
  await expect(label).toHaveText('<b>Ana</b>TurmaEscola');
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

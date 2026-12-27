import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy, labelSizeTitle, labelUsesNote } from '#source/copy';
import { boxOf, centerOf, cursorAt } from '#tests/browser/helpers/boxes';
import { isPictureDrawn } from '#tests/browser/helpers/hold-pictures';
import {
  choicesOf,
  dialogGallery,
  expectLabels,
  expectPhoto,
  expectSteadyLoading,
  expectWholeLabels,
  galleryViewports,
  hiddenRoom,
  openGalleryWithoutMotion,
  shownSlide,
} from '#tests/browser/helpers/item-gallery';
import { settlePage } from '#tests/browser/helpers/motion';
import {
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  sidewaysPhoneViewport,
  sizeName,
  tabletViewport,
} from '#tests/browser/helpers/viewports';

const LABEL_COUNT = 18;
const labelSizes = [
  { mark: 'P', measure: '2x5 cm', use: copy.text.labelSizeSmallUse, view: 'pequenas' },
  { mark: 'M', measure: '3x5 cm', use: copy.text.labelSizeMediumUse, view: 'medias' },
  { mark: 'G', measure: '6x8 cm', use: copy.text.labelSizeLargeUse, view: 'grandes' },
] as const;
const [smallSize, mediumSize] = labelSizes;

for (const viewport of [
  desktopViewport,
  narrowPhoneViewport,
  phoneViewport,
  sidewaysPhoneViewport,
  tabletViewport,
]) {
  test(`every size opens the photo of its things at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await openGalleryWithoutMotion(page, '/', viewport);
    for (const size of labelSizes) {
      await openerOf(page, size).click();
      await settlePage(page);
      await expectPhoto(dialogGallery(page), size.view);
      await expectWholeLabels(dialogGallery(page));
      await closeDialog(page);
    }
  });
}

for (const viewport of galleryViewports) {
  test(`the photos of the home page keep one height without scrolling on a screen of ${sizeName(viewport)} @safari @no-tablet`, async ({
    page,
  }) => {
    await openGalleryWithoutMotion(page, '/', viewport);
    const dialog = page.getByRole('dialog');
    const heights: number[] = [];
    for (const size of labelSizes) {
      await openerOf(page, size).click();
      await settlePage(page);
      const { height } = await boxOf(dialog);
      heights.push(height);
      expect(await hiddenRoom(dialog)).toBeLessThanOrEqual(0);
      await closeDialog(page);
    }
    expect(new Set(heights).size).toBe(1);
  });
}

for (const viewport of [desktopViewport, phoneViewport]) {
  test(`the dialog of the home page keeps its height while its photo loads at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await expectSteadyLoading(page, async () => {
      await openMedium(page);
    });
  });
}

test('the photos of the uses load only after a touch on a size', async ({ page }) => {
  await page.goto('/');
  await openerOf(page, mediumSize).scrollIntoViewIfNeeded();
  await settlePage(page);
  const photos = await dialogOf(page).locator('[data-part="gallery-slide"] img').all();
  expect(photos).not.toHaveLength(0);
  for (const photo of photos) {
    expect(await isPictureDrawn(photo)).toBe(false);
  }
  const gallery = await openMedium(page);
  await expect.poll(() => isPictureDrawn(shownSlide(gallery).locator('img'))).toBe(true);
});

test('the photos of the home page have the words of the labels of the page and ask for no name', async ({
  page,
}) => {
  await page.goto('/');
  const gallery = await openMedium(page);
  await expectLabels(gallery, LABEL_COUNT, /^Helena3ª série A$/u);
  await expect(gallery.getByText(labelUsesNote('')).filter({ visible: true })).toBeVisible();
  await expect(gallery.getByText(copy.text.labelUsesNameHint)).toHaveCount(0);
});

test('the photos of the home page pass from the whole desk to each size', async ({ page }) => {
  await page.goto('/');
  const gallery = await openMedium(page);
  for (const [index, view] of ['', ...labelSizes.map((size) => size.view)].entries()) {
    await choicesOf(gallery).nth(index).click();
    await expectPhoto(gallery, view);
  }
  await closeDialog(page);
  await openerOf(page, smallSize).click();
  await expectPhoto(gallery, smallSize.view);
});

test('a tap on the supplies or on the words of a size opens its photo', async ({ page }) => {
  await page.goto('/');
  for (const size of labelSizes) {
    const line = lineOf(page, size);
    for (const part of [
      line.locator('[data-part="school-supply"]').last(),
      line.getByText(size.use),
    ]) {
      await expectOpenedBy(part, size);
    }
  }
});

test('a tap on a label of the pile, or on its letter, opens the photo of its size', async ({
  page,
}) => {
  await page.goto('/');
  for (const size of labelSizes) {
    const label = page
      .locator('[data-part="label-size-pile"]')
      .getByRole('button', { description: titleOf(size), name: copy.text.labelUsesLink });
    for (const part of [label, label.getByText(size.mark, { exact: true })]) {
      await expectOpenedBy(part, size);
    }
  }
});

async function closeDialog(page: Page): Promise<void> {
  await page.keyboard.press('Escape');
  await expect(dialogOf(page)).toBeHidden();
}

function dialogOf(page: Page): Locator {
  return page.locator('[data-part="dialog"]');
}

async function expectOpenedBy(part: Locator, { view }: LabelSize): Promise<void> {
  const page = part.page();
  await part.scrollIntoViewIfNeeded();
  await settlePage(page);
  const middle = centerOf(await boxOf(part));
  expect(await cursorAt(page, middle)).toBe('zoom-in');
  await page.mouse.click(middle.left, middle.top);
  await expect(dialogOf(page)).toBeVisible();
  await expectPhoto(dialogGallery(page), view);
  await closeDialog(page);
}

function lineOf(page: Page, { use }: LabelSize): Locator {
  return page.locator('[data-part="label-size"]').filter({ hasText: use });
}

function openerOf(page: Page, size: LabelSize): Locator {
  return lineOf(page, size).getByRole('button', {
    description: titleOf(size),
    name: copy.text.labelUsesLink,
  });
}

async function openMedium(page: Page): Promise<Locator> {
  await openerOf(page, mediumSize).click();
  await expect(dialogOf(page)).toBeVisible();
  return dialogGallery(page);
}

function titleOf({ mark, measure }: LabelSize): string {
  return labelSizeTitle(mark, measure);
}

type LabelSize = (typeof labelSizes)[number];

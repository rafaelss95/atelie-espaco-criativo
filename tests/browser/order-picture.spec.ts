import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import {
  expectLetteredPicture,
  expectLettersInPlace,
  letteredPictureOf,
} from '#tests/browser/helpers/lettered-picture';
import { withoutMotion } from '#tests/browser/helpers/motion';
import { fillOrder } from '#tests/browser/helpers/order-fields';
import { desktopViewport, phoneViewport } from '#tests/browser/helpers/viewports';

const GIFT = '[data-part="included-keychain"]';
const KIT_PATH = '/catalogo/kit-completo';
const LABEL_FONT = 'Chewy';
const STICKER_PATH = '/catalogo/adesivo-de-vinil';
const STUDENT_CHECKBOX = '[data-part="student-checkbox"]';
const order = { name: 'Ana', schoolClass: '2º B' };
const wordParts = ['item-use-name', 'lettering-line', 'sticker-name'];

test.use(withoutMotion);

for (const viewport of [desktopViewport, phoneViewport]) {
  test(`the gifts of a kit take the order at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    await fillOrder(page, order);
    for (const gift of await shownParts(page, GIFT)) {
      await expectLetteredPicture(gift, order);
      await expectLettersInPlace(gift);
    }
  });
}

for (const path of [KIT_PATH, STICKER_PATH]) {
  test(`the labels of the children of ${path} keep their own names @no-tablet`, async ({
    page,
  }) => {
    await page.goto(path);
    await fillOrder(page, order);
    const labels = page.locator(STUDENT_CHECKBOX);
    await expect(labels.getByRole('img')).toBeVisible();
    await expect(letteredPictureOf(labels)).toHaveCount(0);
  });
}

for (const path of [KIT_PATH, STICKER_PATH]) {
  test(`every label of ${path} has the same letters @no-tablet`, async ({ page }) => {
    await page.goto(path);
    await fillOrder(page, order);
    const words = page.locator(wordParts.map((part) => `[data-part="${part}"]`).join(', '));
    const families = await words.evaluateAll((elements) =>
      elements.map((element) => getComputedStyle(element).fontFamily),
    );
    const [family, ...others] = new Set(families);
    expect(family).toContain(LABEL_FONT);
    expect(others).toStrictEqual([]);
  });
}

async function shownParts(page: Page, part: string): Promise<ReadonlyArray<Locator>> {
  const parts = await page.getByRole('main').locator(part).filter({ visible: true }).all();
  expect(parts).not.toStrictEqual([]);
  for (const shown of parts) {
    await shown.scrollIntoViewIfNeeded();
  }
  return parts;
}

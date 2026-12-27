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

const GIFT = '[data-part="gift-keychain"]';
const KIT_PATH = '/catalogo/kit-completo';
const LABEL_FONT = 'Chewy';
const LOOSE_LABEL = '[data-part="label-with-student"]';
const STICKER_PATH = '/catalogo/adesivo-de-vinil';
const STUDENT_LABELS = '.student-checkbox-pictures-labels';
const order = { name: 'Ana', schoolClass: '2º B' };
const wordParts = ['label-use-name', 'lettering-line', 'sticker-name'];

test.use(withoutMotion);

for (const viewport of [desktopViewport, phoneViewport]) {
  test(`the gifts and the student labels of a kit take the order at ${String(viewport.width)} pixels @safari @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(KIT_PATH);
    await fillOrder(page, order);
    for (const part of [GIFT, STUDENT_LABELS]) {
      for (const picture of await shownParts(page, part)) {
        await expectLetteredPicture(picture, order);
        await expectLettersInPlace(picture);
      }
    }
  });
}

test('each loose student label takes the order and goes back to its own name @no-tablet', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(STICKER_PATH);
  await fillOrder(page, { name: 'Ana', schoolClass: '' });
  const labels = await shownParts(page, LOOSE_LABEL);
  for (const label of labels) {
    await expectLetteredPicture(label, { name: 'Ana', schoolClass: 'Turma' });
  }
  await fillOrder(page, { name: '', schoolClass: '' });
  for (const label of labels) {
    await expect(letteredPictureOf(label)).not.toHaveAttribute('data-shown');
  }
});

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

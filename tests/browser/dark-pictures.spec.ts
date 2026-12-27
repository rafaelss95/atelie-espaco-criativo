import { expect, test } from '@playwright/test';
import {
  dialogGallery,
  openPhoto,
  pageGallery,
  shownSlide,
} from '#tests/browser/helpers/item-gallery';

const DARK_FILTER = 'brightness(0.8) saturate(0.92)';

for (const slug of ['adesivo-de-vinil', 'chaveiro', 'kit-basico']) {
  test(`the photo of ${slug} rests the eyes in the dark, on the page and enlarged`, async ({
    page,
  }) => {
    const small = shownSlide(pageGallery(page)).locator('[data-part="item-picture"]');
    const enlarged = dialogGallery(page).locator(
      '[data-part="gallery-frame"] [data-part="item-picture"]',
    );
    for (const { colorScheme, filter } of [
      { colorScheme: 'dark', filter: DARK_FILTER },
      { colorScheme: 'light', filter: 'none' },
    ] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(`/catalogo/${slug}`);
      await expect(small).toHaveCSS('filter', filter);
      await openPhoto(page);
      await expect(enlarged).toBeVisible();
      await expect(enlarged).toHaveCSS('filter', filter);
    }
  });
}

test('the shade of a photo in the dark covers the words of its labels too', async ({ page }) => {
  for (const { colorScheme, shade } of [
    { colorScheme: 'dark', shade: 'rgba(0, 0, 0, 0.2)' },
    { colorScheme: 'light', shade: 'rgba(0, 0, 0, 0)' },
  ] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto('/catalogo/cartela-avulsa-mista?foto=medias');
    const print = shownSlide(dialogGallery(page)).locator('[data-part="item-use-print"]');
    await expect(print.locator('[data-part="item-use-name"]').first()).toBeVisible();
    const cover = await print.evaluate((element) => {
      const { backgroundColor, position } = getComputedStyle(element, '::after');
      return { backgroundColor, position };
    });
    expect(cover).toStrictEqual({ backgroundColor: shade, position: 'absolute' });
  }
});

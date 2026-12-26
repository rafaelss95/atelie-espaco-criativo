import { expect, test } from '@playwright/test';
import {
  dialogGallery,
  openPhoto,
  pageGallery,
  shownSlide,
} from '#tests/browser/helpers/label-gallery';

const DARK_FILTER = 'brightness(0.8) saturate(0.92)';

for (const slug of ['adesivo-de-vinil', 'chaveiro', 'kit-basico']) {
  test(`the photo of ${slug} rests the eyes in the dark, on the page and enlarged`, async ({
    page,
  }) => {
    const small = shownSlide(pageGallery(page)).locator('[data-part="school-label-picture"]');
    const enlarged = dialogGallery(page).locator(
      '[data-part="gallery-frame"] [data-part="school-label-picture"]',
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

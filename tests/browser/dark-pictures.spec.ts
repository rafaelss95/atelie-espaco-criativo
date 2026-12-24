import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

const labels = [
  { darkFilter: 'brightness(0.9)', picture: 'cutout', slug: 'chaveiro' },
  { darkFilter: 'brightness(0.8) saturate(0.92)', picture: 'photo', slug: 'kit-basico' },
];

for (const { darkFilter, picture, slug } of labels) {
  test(`a ${picture} rests the eyes in the dark, on the page and enlarged`, async ({ page }) => {
    const zoom = page.getByRole('button', { description: copy.text.enlargePictureLabel });
    const small = zoom.locator('[data-part="school-label-picture"]');
    const enlarged = page.getByRole('dialog').locator('[data-part="school-label-picture"]');
    for (const { colorScheme, filter } of [
      { colorScheme: 'dark', filter: darkFilter },
      { colorScheme: 'light', filter: 'none' },
    ] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(`/etiquetas/${slug}`);
      await expect(small).toHaveCSS('filter', filter);
      await zoom.click();
      await expect(enlarged).toBeVisible();
      await expect(enlarged).toHaveCSS('filter', filter);
    }
  });
}

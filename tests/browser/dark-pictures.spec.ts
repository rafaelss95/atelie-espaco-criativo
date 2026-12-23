import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';

const looks = [
  { colorScheme: 'dark', filter: 'brightness(0.8) saturate(0.92)' },
  { colorScheme: 'light', filter: 'none' },
] as const;

test('the pictures rest the eyes in the dark and the enlarged one keeps its colors', async ({
  page,
}) => {
  const zoom = page.getByRole('button', { description: copy.text.enlargePictureLabel });
  const picture = zoom.locator('[data-part="school-label-picture"]');
  const enlarged = page.getByRole('dialog').locator('[data-part="school-label-picture"]');
  for (const { colorScheme, filter } of looks) {
    await page.emulateMedia({ colorScheme });
    await page.goto('/etiquetas/kit-basico');
    await expect(picture).toHaveCSS('filter', filter);
    await zoom.click();
    await expect(enlarged).toBeVisible();
    await expect(enlarged).toHaveCSS('filter', 'none');
  }
});

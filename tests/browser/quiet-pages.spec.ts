import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { cartOpener, saveKit } from '#tests/browser/helpers/cart';
import { watchProblems } from '#tests/browser/helpers/page-problems';
import { LUXURY_KIT_PATH, LUXURY_KIT_TITLE } from '#tests/browser/helpers/products';
import { saveTheme, ThemeName } from '#tests/browser/helpers/themes';

test('the pages stay free of errors through the shop @built-quiet', async ({ page }) => {
  const problems = watchProblems(page);
  await page.goto('/');
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('contentinfo')).toBeAttached();
  await page.goto('/catalogo');
  await visitProduct(page);
  expect(problems).toEqual([]);
});

test('the product page stays free of errors on a direct visit', async ({ page }) => {
  const problems = watchProblems(page);
  await page.goto('/produtos/cofrinho');
  await expect(page.locator('[data-part="product-art-live"]')).toBeVisible();
  expect(problems).toEqual([]);
});

test('the saved cart and theme survive a visit without a reload', async ({ page }) => {
  const problems = watchProblems(page);
  await saveKit(page);
  await saveTheme(page, ThemeName.DARK);
  let loadCount = 0;
  page.on('load', () => {
    loadCount += 1;
  });
  await page.goto('/catalogo');
  await page.getByRole('switch', { name: copy.text.switchToLightModeLabel }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', ThemeName.LIGHT);
  await expect(cartOpener(page)).toContainText('1');
  await visitProduct(page);
  await expect(cartOpener(page)).toContainText('1');
  await expect(page.locator('html')).toHaveAttribute('data-theme', ThemeName.LIGHT);
  expect(loadCount).toBe(1);
  expect(problems).toEqual([]);
});

async function visitProduct(page: Page): Promise<void> {
  await page.getByRole('link', { exact: true, name: LUXURY_KIT_TITLE }).click();
  await expect(page).toHaveURL(new RegExp(`${LUXURY_KIT_PATH}$`, 'u'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(LUXURY_KIT_TITLE);
}

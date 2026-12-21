import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { cartOpener } from '#tests/browser/helpers/cart';
import { reachableLink } from '#tests/browser/helpers/navigation';
import { watchProblems } from '#tests/browser/helpers/page-problems';
import { LUXURY_KIT_PATH } from '#tests/browser/helpers/products';
import { saveTheme, ThemeName } from '#tests/browser/helpers/themes';

const LUXURY_KIT_TITLE = 'Kit Festa Luxo 3D';
const savedKit = {
  color: '',
  eventDate: '',
  gender: 'Menina',
  image: '/assets/products/01-girls-luxury-kit.svg',
  imageAlt: LUXURY_KIT_TITLE,
  name: LUXURY_KIT_TITLE,
  notes: '',
  page: LUXURY_KIT_PATH,
  personAge: '25',
  personName: 'Helena',
  personTheme: '',
  price: 'R$ 5,50',
  quantity: 1,
  units: '25',
};

test('the pages stay free of errors through the shop @built-quiet', async ({ page }) => {
  const problems = watchProblems(page);
  await page.goto('/');
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('contentinfo')).toBeAttached();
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
  await page.addInitScript((kit) => {
    localStorage.setItem('atelie-cart', JSON.stringify([kit]));
  }, savedKit);
  await saveTheme(page, ThemeName.DARK);
  let loadCount = 0;
  page.on('load', () => {
    loadCount += 1;
  });
  await page.goto('/');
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
  const catalogLink = await reachableLink(page, copy.text.catalogNavigationLabel);
  await catalogLink.click();
  await expect(page).toHaveURL(/\/catalogo$/u);
  await page.getByRole('link', { exact: true, name: LUXURY_KIT_TITLE }).click();
  await expect(page).toHaveURL(new RegExp(`${LUXURY_KIT_PATH}$`, 'u'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(LUXURY_KIT_TITLE);
}

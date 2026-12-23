import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { watchProblems } from '#tests/browser/helpers/page-problems';
import { saveTheme, ThemeName } from '#tests/browser/helpers/themes';

const KIT_CARD_NAME = 'Kit Básico';
const KIT_PATH = '/etiquetas/kit-basico';

test('the pages stay free of errors through the store @safari', async ({ page }) => {
  const problems = watchProblems(page);
  await page.goto('/');
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('contentinfo')).toBeAttached();
  await visitKit(page);
  expect(problems).toEqual([]);
});

test('the label page stays free of errors on a direct visit', async ({ page }) => {
  const problems = watchProblems(page);
  await page.goto(KIT_PATH);
  await expect(page.locator('[data-part="label-form"]')).toBeVisible();
  expect(problems).toEqual([]);
});

test('a cart saved by the earlier store causes no error', async ({ page }) => {
  const problems = watchProblems(page);
  await page.addInitScript(() => {
    localStorage.setItem('atelie-cart', '[{"id":"tubete","quantity":20}]');
    localStorage.setItem('atelie-coupon', 'BEMVINDO');
  });
  for (const path of ['/', KIT_PATH]) {
    await page.goto(path);
    await expect(page.locator('body')).toHaveAttribute('data-store-ready', 'true');
  }
  expect(problems).toEqual([]);
});

test('the chosen theme survives a visit without a reload', async ({ page }) => {
  const problems = watchProblems(page);
  await saveTheme(page, ThemeName.DARK);
  let loadCount = 0;
  page.on('load', () => {
    loadCount += 1;
  });
  await page.goto('/');
  await page.getByRole('switch', { name: copy.text.switchToLightModeLabel }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', ThemeName.LIGHT);
  await visitKit(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', ThemeName.LIGHT);
  expect(loadCount).toBe(1);
  expect(problems).toEqual([]);
});

async function visitKit(page: Page): Promise<void> {
  await page.getByRole('main').getByRole('link', { name: KIT_CARD_NAME }).click();
  await expect(page).toHaveURL(new RegExp(`${KIT_PATH}$`, 'u'));
  await expect(page.locator('[data-part="label-form"]')).toBeVisible();
}

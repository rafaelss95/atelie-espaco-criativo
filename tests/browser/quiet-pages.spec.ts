import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { saveTheme, ThemeName } from '#tests/browser/helpers/themes';

const KIT_CARD_NAME = 'Kit Básico';
const KIT_PATH = '/catalogo/kit-basico';

test('the pages stay free of errors through the shop @safari', async ({ page }) => {
  const problems = watchProblems(page);
  await page.goto('/');
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('contentinfo')).toBeAttached();
  await visitKit(page);
  expect(problems).toStrictEqual([]);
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
  expect(problems).toStrictEqual([]);
});

async function visitKit(page: Page): Promise<void> {
  await page.getByRole('main').getByRole('link', { name: KIT_CARD_NAME }).click();
  await expect(page).toHaveURL(new RegExp(`${KIT_PATH}$`, 'u'));
  await expect(page.locator('[data-part="item-form"]')).toBeVisible();
}

function watchProblems(page: Page): ReadonlyArray<string> {
  const problems: string[] = [];
  page.on('pageerror', (error) => {
    problems.push(error.message);
  });
  page.on('console', (message) => {
    if (message.type() === 'error') {
      problems.push(`${message.text()} ${message.location().url}`);
    }
  });
  return problems;
}

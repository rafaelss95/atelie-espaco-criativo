import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { copy } from '#source/copy';

export const KIT_PATH = '/etiquetas/kit-basico';

export async function fillOrder(
  page: Page,
  { name, schoolClass, theme = '' }: Order,
): Promise<void> {
  await page.locator('[name="person-name"]').fill(name);
  await page.locator('[name="person-class"]').fill(schoolClass);
  await page.locator('[name="label-theme"]').fill(theme);
}

export async function openDesk(page: Page): Promise<Locator> {
  await page.getByRole('button', { name: copy.text.labelUsesLink }).click();
  const desk = page.locator('[data-part="label-desk"]');
  await expect(desk).toBeVisible();
  return desk;
}

type Order = { name: string; schoolClass: string; theme?: string };

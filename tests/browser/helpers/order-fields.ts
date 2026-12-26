import type { Page } from '@playwright/test';

export const crowdedOrder = {
  name: 'Maria Eduarda Vasconcelos de Albuquerque',
  schoolClass: 'Educação Infantil Integral Tarde Turma B',
  theme: 'Superheróis e princesas da floresta encantada com coalas',
};

export async function fillOrder(
  page: Page,
  { name, schoolClass, theme = '' }: Order,
): Promise<void> {
  await page.locator('[name="person-name"]').fill(name);
  await page.locator('[name="person-class"]').fill(schoolClass);
  await page.locator('[name="label-theme"]').fill(theme);
}

type Order = { name: string; schoolClass: string; theme?: string };

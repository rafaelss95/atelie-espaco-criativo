import type { Page } from '@playwright/test';
import type { LabelText } from '#source/label-name-lines';

export const crowdedOrder = {
  name: 'Maria Eduarda Vasconcelos de Albuquerque',
  school: 'Colégio Nossa Senhora da Conceição de Lourdes',
  schoolClass: 'Educação Infantil Integral Tarde Turma B',
  theme: 'Superheróis e princesas da floresta encantada com coalas',
};
export const emptyOrder = { name: '', school: '', schoolClass: '' };
export const shortOrder = { name: 'Ana', school: 'Girassol', schoolClass: '2º B' };

export async function fillOrder(
  page: Page,
  { name, school, schoolClass, theme = '' }: Order,
): Promise<void> {
  await page.locator('[name="person-name"]').fill(name);
  await page.locator('[name="person-school"]').fill(school);
  await page.locator('[name="person-class"]').fill(schoolClass);
  await page.locator('[name="label-theme"]').fill(theme);
}

type Order = LabelText & OrderTheme;

type OrderTheme = { theme?: string };

import type { Locator, Page, ViewportSize } from '@playwright/test';
import { copy } from '#source/copy';

export async function openStudentCheckbox(
  page: Page,
  viewport: ViewportSize,
  path: string,
): Promise<Locator> {
  await page.setViewportSize(viewport);
  await page.goto(path);
  return page.locator('[data-part="student-checkbox"]');
}

export function studentOf(page: Page): Locator {
  return page.getByRole('checkbox', { name: copy.text.studentAdd });
}

export function totalOf(page: Page): Locator {
  return page.locator('[data-part="order-total"] [data-part="chosen-total"]');
}

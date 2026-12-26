import type { Locator, Page, ViewportSize } from '@playwright/test';

export async function openStudentCheckbox(
  page: Page,
  viewport: ViewportSize,
  path: string,
): Promise<Locator> {
  await page.setViewportSize(viewport);
  await page.goto(path);
  return page.locator('[data-part="student-checkbox"]');
}

import type { Locator, Page } from '@playwright/test';
import { copy } from '#source/copy';

export function mainNavigation(page: Page): Locator {
  return page.getByRole('navigation', { name: copy.text.mainNavigationAriaLabel });
}

export function menuButton(page: Page): Locator {
  return page.getByRole('button', { exact: true, name: copy.text.openMenuAriaLabel });
}

export async function reachableLink(page: Page, label: string): Promise<Locator> {
  const link = mainNavigation(page).getByRole('link', { exact: true, name: label });
  if (!(await link.isVisible())) {
    await menuButton(page).click();
  }
  return link;
}

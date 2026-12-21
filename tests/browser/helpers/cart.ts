import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { copy } from '#source/copy';
import { settle } from '#tests/browser/helpers/motion';

export async function addToCart(page: Page): Promise<void> {
  await page.getByRole('button', { name: copy.text.addToCartButton.trim() }).click();
}

export function cartDialog(page: Page): Locator {
  return page.getByRole('dialog', { name: copy.text.cartLabel });
}

export function cartOpener(page: Page): Locator {
  return page
    .getByRole('banner')
    .getByRole('button', { name: new RegExp(`^${copy.text.openCartAriaLabel}`, 'u') });
}

export async function clearCart(page: Page): Promise<void> {
  const dialog = await openCart(page);
  await dialog.getByRole('button', { name: copy.text.emptyCartButton }).click();
}

export async function closeCart(page: Page): Promise<void> {
  const dialog = cartDialog(page);
  await dialog.getByRole('button', { name: copy.text.closeCartAriaLabel }).click();
  await expect(dialog).toBeHidden();
}

export async function openCart(page: Page): Promise<Locator> {
  const dialog = cartDialog(page);
  if (!(await dialog.isVisible())) {
    await cartOpener(page).click();
  }
  await expect(dialog).toBeVisible();
  await settle(dialog);
  return dialog;
}

export function sideCartButton(page: Page): Locator {
  return page
    .getByRole('button', { exact: true, name: copy.text.cartLabel })
    .and(page.locator('[data-part="cart-edge"]'));
}

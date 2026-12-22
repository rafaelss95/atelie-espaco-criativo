import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { copy } from '#source/copy';
import { settle } from '#tests/browser/helpers/motion';
import { LUXURY_KIT_PATH, LUXURY_KIT_TITLE } from '#tests/browser/helpers/products';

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

export async function saveKit(page: Page): Promise<void> {
  await page.addInitScript((kit) => {
    localStorage.setItem('atelie-cart', JSON.stringify([kit]));
  }, savedKit);
}

export function sideCartButton(page: Page): Locator {
  return page
    .getByRole('button', { exact: true, name: copy.text.cartLabel })
    .and(page.locator('[data-part="cart-edge"]'));
}

import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { store } from '#source/store';
import {
  addToCart,
  cartDialog,
  cartOpener,
  clearCart,
  closeCart,
  openCart,
  sideCartButton,
} from '#tests/browser/helpers/cart';
import { TRANSPARENT } from '#tests/browser/helpers/colors';
import { settle } from '#tests/browser/helpers/motion';
import { LUXURY_KIT_PATH, LUXURY_KIT_TITLE } from '#tests/browser/helpers/products';
import { saveTheme, ThemeName } from '#tests/browser/helpers/themes';
import { isPhone } from '#tests/browser/helpers/viewports';

const PERSON_NAME = 'Helena';

test('the cart opens and closes on the home page', async ({ page }) => {
  await page.goto('/catalogo');
  const dialog = await openCart(page);
  await expect(dialog.getByText(copy.text.emptyCartHint)).toBeVisible();
  await closeCart(page);
});

test('the side button opens the cart on a wide screen @no-tablet', async ({
  page,
}, information) => {
  await page.goto('/catalogo');
  const button = sideCartButton(page);
  if (isPhone(information)) {
    await expect(button).toBeHidden();
    return;
  }
  await button.hover();
  await button.click();
  await expect(cartDialog(page)).toBeVisible();
});

test('the cart still opens after a visit from the catalog', async ({ page }) => {
  await page.goto('/catalogo');
  let hasReloaded = false;
  page.once('load', () => {
    hasReloaded = true;
  });
  await page.getByRole('link', { exact: true, name: LUXURY_KIT_TITLE }).click();
  await expect(page).toHaveURL(new RegExp(`${LUXURY_KIT_PATH}$`, 'u'));
  expect(hasReloaded).toBe(false);
  await openCart(page);
  await closeCart(page);
});

test('a kit fills the cart with its choices', async ({ page }) => {
  await page.goto(LUXURY_KIT_PATH);
  await page.getByLabel(copy.text.nameLabel).fill(PERSON_NAME);
  await page.getByRole('radio', { name: copy.text.genderGirl }).press('Space');
  await page.getByRole('radio', { name: '25 peças' }).press('Space');
  await addToCart(page);
  await expect(cartOpener(page)).toContainText('1');
  const dialog = await openCart(page);
  const item = dialog.getByRole('listitem');
  await expect(item).toHaveCount(1);
  await expect(item).toContainText(LUXURY_KIT_TITLE);
  await expect(item).toContainText(PERSON_NAME);
  await expect(item.getByText('25', { exact: true })).toBeVisible();
  await expect(dialog.getByText('R$ 130,75').first()).toBeVisible();
  await expect(dialog.getByText(copy.text.emptyCartHint)).toBeHidden();
  const send = dialog.getByRole('link', { name: copy.text.orderOnWhatsAppLabel });
  await expect(send).toHaveAttribute('href', new RegExp(store.whatsapp.number, 'u'));
  await expect(send).not.toHaveAttribute('aria-disabled', 'true');
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`the first click counts as soon as the page is ready with ${reducedMotion} motion`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto(LUXURY_KIT_PATH, { waitUntil: 'commit' });
    await expect(page.locator('body')).toHaveAttribute('data-shop-ready', 'true');
    await addToCart(page);
    await expect(cartOpener(page)).toContainText('1');
  });
}

test('the badge keeps its size while the count changes', async ({ page }) => {
  await page.goto(LUXURY_KIT_PATH);
  await addToCart(page);
  const badge = page.getByRole('banner').locator('[data-part="cart-count"]');
  await expect(badge).toBeVisible();
  await expect(badge).toHaveText('1');
  await openCart(page);
  await closeCart(page);
  await expect(page.locator('[data-cart-fly]')).toHaveCount(0);
  await settle(cartOpener(page));
  const size = await badge.boundingBox();
  await addToCart(page);
  await expect(badge).toHaveText('2');
  await expect.poll(() => badge.boundingBox()).toEqual(size);
});

test('emptying the cart removes its items without a way back', async ({ page }) => {
  await page.goto(LUXURY_KIT_PATH);
  await addToCart(page);
  await clearCart(page);
  await expect(cartOpener(page)).toContainText('0');
  await expect(cartDialog(page).getByRole('listitem')).toHaveCount(0);
  await expect(page.locator('[data-part="cart-toast"]')).toHaveCount(0);
});

test('removing an item empties its row without a way back', async ({ page }) => {
  await page.goto(LUXURY_KIT_PATH);
  await addToCart(page);
  const dialog = await openCart(page);
  const remove = dialog.getByRole('button', { name: copy.text.cartRemoveItemButton });
  await remove.hover();
  await expect(remove).not.toHaveCSS('border-color', TRANSPARENT);
  await expect(remove).not.toHaveCSS('border-style', 'none');
  await remove.click();
  await expect(dialog.getByRole('listitem')).toHaveCount(0);
  await expect(cartOpener(page)).toContainText('0');
  await expect(page.locator('[data-part="cart-toast"]')).toHaveCount(0);
});

test('the picture of an item keeps its colors in the dark theme', async ({ page }) => {
  await saveTheme(page, ThemeName.DARK);
  await page.goto('/produtos/kit-festa-aventura-meninos');
  await expect(page.locator('[data-part="product-art-live"]')).toBeVisible();
  await addToCart(page);
  const dialog = await openCart(page);
  const thumbnail = dialog.locator('[data-part="cart-thumbnail"]');
  await expect(thumbnail).toHaveAttribute('src', /^data:image\/svg\+xml/u);
  await expect(thumbnail).toHaveCSS('filter', 'none');
});

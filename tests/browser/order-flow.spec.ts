import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import {
  cartMessageCoupon,
  cartMessageEventDate,
  cartMessageGender,
  cartSummaryAge,
  cartSummaryName,
  cartSummaryPieceCount,
  copy,
  productOrderNotes,
} from '#source/copy';
import { store } from '#source/store';
import { addToCart, closeCart, openCart } from '#tests/browser/helpers/cart';
import { LUXURY_KIT_PATH } from '#tests/browser/helpers/products';

const BAGS_TITLE = 'Kit Sacolinhas Personalizadas';
const PERSON_AGE = '5 anos';
const PERSON_NAME = 'Helena';
const PERSON_NOTES = 'Borboletas e laço rosa';

test('an order goes from the catalog to WhatsApp', async ({ page }) => {
  await page.goto('/catalogo');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    copy.text.catalogNavigationLabel,
  );
  await page.getByRole('link', { name: BAGS_TITLE }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(BAGS_TITLE);
  await fillPerson(page);
  await addToCart(page);
  const cart = await openCart(page);
  await expect(cart.getByRole('listitem')).toContainText('R$ 71,30');
  await applyCoupon(cart);
  await expect(cart).toContainText('R$ 67,74');
  await expect(cart.getByRole('link', { name: copy.text.orderOnWhatsAppLabel })).toHaveAttribute(
    'href',
    new RegExp(store.whatsapp.number, 'u'),
  );
});

test('the order of a product carries its choices', async ({ page }) => {
  await page.goto(LUXURY_KIT_PATH);
  await fillPerson(page);
  await page.getByLabel(copy.text.observationsLabel).fill(PERSON_NOTES);
  await page.getByRole('radio', { name: '50 peças' }).press('Space');
  const main = page.getByRole('main');
  await applyCoupon(main);
  const order = main.getByRole('link', { name: copy.text.orderOnWhatsAppLabel });
  await expect(order).toHaveAttribute('target', '_blank');
  await expect.poll(() => messageOf(order)).toContain(cartMessageCoupon('BEMVINDO'));
  const message = await messageOf(order);
  for (const line of [
    cartMessageEventDate('02/06/2027'),
    cartMessageGender(copy.text.genderGirl),
    cartSummaryAge(PERSON_AGE),
    cartSummaryName(PERSON_NAME),
    cartSummaryPieceCount('50'),
    productOrderNotes(PERSON_NOTES),
  ]) {
    expect(message).toContain(line);
  }
  expect(message).not.toContain('R$');
  for (const link of await page.locator('[data-order="whatsapp"]').all()) {
    expect(await messageOf(link)).toBe(message);
  }
});

test('the coupon of the cart reaches the page after it applies', async ({ page }) => {
  await page.goto('/produtos/lousa-magica');
  const main = page.getByRole('main');
  const coupon = main.getByLabel(copy.text.couponLabel);
  await addToCart(page);
  const cart = await openCart(page);
  await cart.getByLabel(copy.text.couponLabel).fill('bemvindo');
  await closeCart(page);
  await expect(coupon).toHaveValue('');
  await openCart(page);
  await applyCoupon(cart);
  await closeCart(page);
  await expect(coupon).toHaveValue('BEMVINDO');
});

async function applyCoupon(area: Locator): Promise<void> {
  await area.getByLabel(copy.text.couponLabel).fill('bemvindo');
  await area.getByRole('button', { name: copy.text.applyCouponButton }).click();
  await expect(area).toContainText('Cupom aplicado');
}

async function fillPerson(page: Page): Promise<void> {
  await page.getByLabel(copy.text.nameLabel).fill(PERSON_NAME);
  await page.getByLabel(copy.text.ageLabel).fill(PERSON_AGE);
  await page.getByRole('radio', { name: copy.text.genderGirl }).press('Space');
  await page.getByLabel(copy.text.eventDateLabel).fill('02062027');
}

async function messageOf(link: Locator): Promise<string> {
  const address = (await link.getAttribute('href')) ?? '';
  return new URL(address).searchParams.get('text') ?? '';
}

import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxesOf, boxOf, centerOf, overlappingPairs } from '#tests/browser/helpers/boxes';
import { addToCart, closeCart, openCart } from '#tests/browser/helpers/cart';
import { contrastRatio, styleOf, TRANSPARENT } from '#tests/browser/helpers/colors';

const ALIGNMENT_TOLERANCE_IN_PIXELS = 1;
const CENTER_TOLERANCE_IN_PIXELS = 3;
const ICON_CONTRAST_RATIO = 3;
const TARGET_SIZE_IN_PIXELS = 44;
const TEXT_CONTRAST_RATIO = 4.5;

test('the close button stays flat, large, and readable', async ({ page }) => {
  await page.goto('/');
  const dialog = await openCart(page);
  const close = dialog.getByRole('button', { name: copy.text.closeCartAriaLabel });
  const box = await boxOf(close);
  expect(box.width).toBeGreaterThanOrEqual(TARGET_SIZE_IN_PIXELS);
  expect(box.height).toBeGreaterThanOrEqual(TARGET_SIZE_IN_PIXELS);
  await expect(close).toHaveCSS('background-color', TRANSPARENT);
  const surface = await styleOf(dialog, 'background-color');
  expect(contrastRatio(await styleOf(close, 'color'), surface)).toBeGreaterThanOrEqual(
    ICON_CONTRAST_RATIO,
  );
  const title = dialog.getByRole('heading', { name: copy.text.cartLabel });
  expect(contrastRatio(await styleOf(title, 'color'), surface)).toBeGreaterThanOrEqual(
    TEXT_CONTRAST_RATIO,
  );
  const drift = centerOf(await boxOf(title)).top - centerOf(box).top;
  expect(Math.abs(drift)).toBeLessThanOrEqual(CENTER_TOLERANCE_IN_PIXELS);
  await page.keyboard.press('Tab');
  await close.focus();
  await expect(close).not.toHaveCSS('outline-style', 'none');
  await closeCart(page);
});

test('the coupon and the postal code share one column', async ({ page }) => {
  await page.goto('/');
  const dialog = await openCart(page);
  await expectSameColumn(
    dialog.getByLabel(copy.text.couponLabel),
    dialog.getByLabel(copy.text.postalCodeLabel),
  );
  await expectSameColumn(
    dialog.getByRole('button', { name: copy.text.applyCouponButton }),
    dialog.getByRole('button', { name: copy.text.calculateShippingButton }),
  );
});

test('the order button fills the foot of the cart', async ({ page }) => {
  await page.goto('/');
  const dialog = await openCart(page);
  const send = dialog.locator('[data-part="cart-send"]');
  const box = await boxOf(send);
  const frame = await boxOf(dialog);
  expect(Math.abs(box.x - frame.x)).toBeLessThanOrEqual(ALIGNMENT_TOLERANCE_IN_PIXELS);
  expect(Math.abs(box.width - frame.width)).toBeLessThanOrEqual(ALIGNMENT_TOLERANCE_IN_PIXELS);
});

test('nothing covers the texts of an item in the cart', async ({ page }) => {
  await page.goto('/produtos/tubete');
  await addToCart(page);
  const dialog = await openCart(page);
  const item = dialog.locator('[data-part="cart-item"]');
  const texts = item.locator('[data-part="cart-item-title"], [data-part="cart-unit"]');
  const boxes = [...(await boxesOf(texts)), ...(await boxesOf(item.getByRole('button')))];
  expect(overlappingPairs(boxes.map((box, index) => ({ box, name: String(index) })))).toEqual([]);
});

async function expectSameColumn(one: Locator, other: Locator): Promise<void> {
  const first = await boxOf(one);
  const second = await boxOf(other);
  for (const side of ['height', 'width', 'x'] as const) {
    expect(Math.abs(first[side] - second[side]), side).toBeLessThanOrEqual(
      ALIGNMENT_TOLERANCE_IN_PIXELS,
    );
  }
}

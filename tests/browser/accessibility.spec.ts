import type { Locator, Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { copy, incompletePostalCodeTooltip } from '#source/copy';
import { POSTAL_CODE_DIGIT_COUNT } from '#source/postal-code';
import { boxOf, centerOf, cursorAt, expectInsideScreen } from '#tests/browser/helpers/boxes';
import {
  addToCart,
  cartDialog,
  cartOpener,
  clearCart,
  openCart,
} from '#tests/browser/helpers/cart';
import { settlePage } from '#tests/browser/helpers/motion';
import { menuButton } from '#tests/browser/helpers/navigation';
import { ThemeName } from '#tests/browser/helpers/themes';

const POINTER_STEP_COUNT = 8;
const DISABLED_CONTROLS = 'button:disabled, [aria-disabled="true"]';
const pagePaths = [
  '/',
  '/404.html',
  '/catalogo',
  '/etiquetas',
  '/etiquetas/kit-basico',
  '/produtos/kit-sacolinhas-meninas',
  '/produtos/tubete',
];

test('every disabled control explains itself in each page state', async ({ page }) => {
  for (const path of pagePaths) {
    await page.goto(path);
    await settlePage(page);
    await expectReasons(page, path);
    if (!(await cartOpener(page).isVisible())) {
      continue;
    }
    await openCart(page);
    await expectReasons(page, `${path} cart`);
  }
});

test('the menu, the questions, and a cleared cart keep their reasons', async ({ page }) => {
  await page.goto('/');
  if (await menuButton(page).isVisible()) {
    await menuButton(page).click();
    await expectReasons(page, 'menu');
  }
  await page.getByText(copy.text.faqOrderQuestion, { exact: true }).click();
  await expectReasons(page, 'question');
  await page.goto('/produtos/kit-sacolinhas-meninas');
  await addToCart(page);
  await expect(cartOpener(page)).toContainText('1');
  await clearCart(page);
  await expectReasons(page, 'cleared cart');
});

test('a disabled control explains itself to the pointer @mouse', async ({ page }) => {
  await page.goto('/catalogo');
  await openCart(page);
  const clear = page.getByRole('button', { name: copy.text.emptyCartButton });
  await expect(clear).toHaveAttribute('aria-disabled', 'true');
  await clear.hover();
  expect(await pointedCursor(clear)).toBe('not-allowed');
  const reason = page.getByRole('tooltip', { name: copy.text.nothingToEmptyCartToast });
  await expect(reason).toBeVisible();
  await expectInsideScreen(reason);
  const box = await boxOf(clear);
  for (let step = 1; step < POINTER_STEP_COUNT; step += 1) {
    await page.mouse.move(box.x + (box.width * step) / POINTER_STEP_COUNT, centerOf(box).top);
    await expect(reason).toBeVisible();
  }
});

test('a disabled control explains itself to the keyboard', async ({ page }) => {
  await page.goto('/produtos/tubete');
  const fields = page.getByRole('main');
  await fields.getByLabel(copy.text.postalCodeLabel).focus();
  await page.keyboard.press('Tab');
  await expect(
    fields.getByRole('button', { name: copy.text.calculateShippingButton }),
  ).toBeFocused();
  const reason = page.getByRole('tooltip', {
    name: incompletePostalCodeTooltip(POSTAL_CODE_DIGIT_COUNT),
  });
  await expect(reason).toBeVisible();
  await expectInsideScreen(reason);
});

test('a disabled control explains itself to a finger @touch', async ({ page }) => {
  await page.goto('/produtos/tubete');
  const apply = page.getByRole('main').getByRole('button', { name: copy.text.applyCouponButton });
  await apply.scrollIntoViewIfNeeded();
  const point = centerOf(await boxOf(apply));
  await page.touchscreen.tap(point.left, point.top);
  const reason = page.getByRole('tooltip', { name: copy.text.enterCouponToApplyToast });
  await expect(reason).toBeVisible();
  await expectInsideScreen(reason);
});

for (const theme of Object.values(ThemeName)) {
  test.describe(`the ${theme} theme`, () => {
    test.use({ colorScheme: theme });

    test('axe reports no violations on the pages', async ({ page }) => {
      for (const path of pagePaths) {
        await page.goto(path);
        await expectCleanAudit(page, path);
      }
    });

    test('axe reports no violations on the open states', async ({ page }) => {
      await page.goto('/catalogo');
      await openCart(page);
      await expectCleanAudit(page, 'cart');
      await page.keyboard.press('Escape');
      await expect(cartDialog(page)).toBeHidden();
      await page.goto('/');
      if (await menuButton(page).isVisible()) {
        await menuButton(page).click();
        await expectCleanAudit(page, 'menu');
      }
      await page.getByText(copy.text.faqOrderQuestion, { exact: true }).click();
      await expectCleanAudit(page, 'question');
    });
  });
}

async function expectCleanAudit(page: Page, state: string): Promise<void> {
  await settlePage(page);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations, state).toEqual([]);
}

async function expectReason(control: Locator, state: string): Promise<void> {
  const reasonId = (await control.getAttribute('aria-describedby')) ?? '';
  const reason = control.page().locator(`[id="${reasonId}"]`);
  await expect(reason, state).toHaveRole('tooltip');
  await expect(reason, state).not.toBeEmpty();
  await control.scrollIntoViewIfNeeded();
  expect(await pointedCursor(control), state).toBe('not-allowed');
}

async function expectReasons(page: Page, state: string): Promise<void> {
  for (const control of await page.locator(DISABLED_CONTROLS).filter({ visible: true }).all()) {
    await expectReason(control, state);
  }
}

async function pointedCursor(control: Locator): Promise<string> {
  return cursorAt(control.page(), centerOf(await boxOf(control)));
}

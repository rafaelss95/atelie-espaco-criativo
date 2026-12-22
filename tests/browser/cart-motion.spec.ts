import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { cartDialog, openCart, sideCartButton } from '#tests/browser/helpers/cart';
import { TRANSPARENT } from '#tests/browser/helpers/colors';
import { settle } from '#tests/browser/helpers/motion';

const MINIMUM_FRAME_COUNT = 3;
const SLIDE_TOLERANCE_IN_PIXELS = 2;
const outsidePoint = { left: 12, top: 140 };

test('the side button keeps its box under the pointer @cart-motion @mouse', async ({ page }) => {
  await page.goto('/catalogo');
  const button = sideCartButton(page);
  const before = await boxOf(button);
  await button.hover();
  await settle(button);
  expect(await boxOf(button)).toEqual(before);
});

test('the open cart covers the floating buttons @cart-webkit', async ({ page }) => {
  await page.goto('/catalogo');
  const dialog = await openCart(page);
  await expect(dialog).not.toHaveCSS('background-color', TRANSPARENT);
  const chat = page.locator('[data-kind="whatsapp"][data-layout="floating"]');
  await expect(chat).toHaveCSS('visibility', 'hidden');
});

test('the side button rides the panel while it opens and closes @cart-motion @mouse', async ({
  page,
}) => {
  await page.goto('/catalogo');
  const dialog = cartDialog(page);
  const closings = [
    async () => {
      const close = dialog.getByRole('button', { name: copy.text.closeCartAriaLabel });
      await close.click();
    },
    async () => {
      await page.keyboard.press('Escape');
    },
    async () => {
      await page.mouse.click(outsidePoint.left, outsidePoint.top);
    },
  ];
  for (const close of closings) {
    await sideCartButton(page).click();
    await expectSteadySlide(page);
    await settle(dialog);
    await close();
    await expectSteadySlide(page);
    await expect(dialog).toBeHidden();
  }
});

async function expectSteadySlide(page: Page): Promise<void> {
  const distances = await page.locator('[data-part="cart-edge"]').evaluate(slideDistances);
  expect(distances.length).toBeGreaterThanOrEqual(MINIMUM_FRAME_COUNT);
  expect(Math.max(...distances) - Math.min(...distances)).toBeLessThanOrEqual(
    SLIDE_TOLERANCE_IN_PIXELS,
  );
}

async function slideDistances(edge: Element): Promise<number[]> {
  const panel = document.querySelector('[data-part="cart-dialog"]') ?? edge;
  const distances: number[] = [];
  const isMoving = (): boolean =>
    [edge, panel].every((element) =>
      element.getAnimations().some((animation) => animation.playState === 'running'),
    );
  while (isMoving()) {
    distances.push(panel.getBoundingClientRect().left - edge.getBoundingClientRect().right);
    await new Promise((resolve) => {
      requestAnimationFrame(resolve);
    });
  }
  return distances;
}

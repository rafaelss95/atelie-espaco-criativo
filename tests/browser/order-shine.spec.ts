import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { boxOf } from '#tests/browser/helpers/boxes';
import { desktopViewport, phoneViewport } from '#tests/browser/helpers/viewports';

const FINAL_ORDER = '[data-part="final-whatsapp"]:visible';
const HERO_ORDER = '[data-part="hero-whatsapp"]';
const ITEM_ORDER = '[data-part="label-order-link"]';
const ITEM_PATH = '/catalogo/kit-basico';
const QUESTION = '[data-part="faq-whatsapp"]';
const orders = [
  { order: FINAL_ORDER, path: '/' },
  { order: HERO_ORDER, path: '/' },
  { order: ITEM_ORDER, path: ITEM_PATH },
];

for (const { order, path } of orders) {
  test(`the shine crosses ${order} twice when it reaches the screen @safari`, async ({ page }) => {
    await page.addInitScript(watchShines);
    await page.goto(path);
    const button = await reach(page, order);
    await expect(button).toHaveAttribute('data-watched-shine', '::before 2');
    await expect.poll(() => shinesOf(button), { timeout: 8000 }).toStrictEqual([]);
  });
}

test('the shine waits until the button reaches the screen @no-tablet', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(ITEM_PATH);
  const button = page.locator(ITEM_ORDER);
  await expect(page.locator('[data-part="order-bar"]')).toBeInViewport({ ratio: 1 });
  await expect(button).not.toBeInViewport();
  expect(await shinesOf(button)).toStrictEqual([]);
});

test('the shine crosses the button of an item under the mouse @mouse', async ({ page }) => {
  await page.setViewportSize(desktopViewport);
  await page.goto(ITEM_PATH);
  const button = await reach(page, ITEM_ORDER);
  await button.hover();
  await expect.poll(() => shinesOf(button)).toContainEqual({ layer: '::after', passCount: 1 });
});

test('the question button stays without a shine of its own', async ({ page }) => {
  await page.goto('/');
  const button = await reach(page, QUESTION);
  expect(await shinesOf(button)).toStrictEqual([]);
});

test('the shine covers its button from edge to edge', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const { order, path } of orders) {
    await page.goto(path);
    const button = await reach(page, order);
    expect(await boxOf(button.locator('[data-part="shine"]'))).toStrictEqual(await boxOf(button));
  }
});

test('the shine rests with reduced motion @safari', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(ITEM_PATH);
  const button = await reach(page, ITEM_ORDER);
  await expect(button).toHaveAttribute('data-visible', '');
  expect(await shinesOf(button)).toStrictEqual([]);
});

async function reach(page: Page, order: string): Promise<Locator> {
  const button = page.locator(order);
  await button.scrollIntoViewIfNeeded();
  await expect(button).toBeInViewport({ ratio: 1 });
  return button;
}

function shinesOf(button: Locator): Promise<Shine[]> {
  return button.evaluate((element) =>
    element.getAnimations({ subtree: true }).flatMap(({ effect, playState }) => {
      const layer = effect instanceof KeyframeEffect ? effect.pseudoElement : null;
      return layer == null || playState === 'finished'
        ? []
        : [{ layer, passCount: effect?.getTiming().iterations ?? 0 }];
    }),
  );
}

function watchShines(): void {
  document.addEventListener('animationstart', (event) => {
    const { pseudoElement } = event;
    const shine = event
      .composedPath()
      .find((part) => part instanceof HTMLElement && part.dataset.part === 'shine');
    const button = shine instanceof HTMLElement ? shine.parentElement : null;
    if (shine instanceof HTMLElement && button != null) {
      const passCount = getComputedStyle(shine, pseudoElement).animationIterationCount;
      button.dataset.watchedShine = `${pseudoElement} ${passCount}`;
    }
  });
}

type Shine = { layer: string; passCount: number };

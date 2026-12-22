import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { cartDialog, openCart, sideCartButton } from '#tests/browser/helpers/cart';
import { TRANSPARENT } from '#tests/browser/helpers/colors';
import { settle } from '#tests/browser/helpers/motion';

const SLIDE_STEP_IN_MILLISECONDS = 30;
const SLIDE_TOLERANCE_IN_PIXELS = 2;
const outsidePoint = { left: 12, top: 140 };
const slideMomentsInMilliseconds = [...Array.from({ length: 15 }).keys()].map(
  (index) => index * SLIDE_STEP_IN_MILLISECONDS,
);

test('the side button keeps its box under the pointer @mouse', async ({ page }) => {
  await page.goto('/catalogo');
  const button = sideCartButton(page);
  const before = await boxOf(button);
  await button.hover();
  await settle(button);
  expect(await boxOf(button)).toEqual(before);
});

test('the open cart covers the floating buttons @safari', async ({ page }) => {
  await page.goto('/catalogo');
  const dialog = await openCart(page);
  await expect(dialog).not.toHaveCSS('background-color', TRANSPARENT);
  const chat = page.locator('[data-kind="whatsapp"][data-layout="floating"]');
  await expect(chat).toHaveCSS('visibility', 'hidden');
});

test('the side button rides the panel while it opens and closes @mouse', async ({ page }) => {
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
    await expectSteadySlide(page, async () => {
      await sideCartButton(page).click();
    });
    await settle(dialog);
    await expectSteadySlide(page, close);
    await expect(dialog).toBeHidden();
  }
});

async function expectSteadySlide(page: Page, start: () => Promise<void>): Promise<void> {
  const edge = page.locator('[data-part="cart-edge"]');
  const [{ distances, sliders, startTimes }] = await Promise.all([
    edge.evaluate(measureSlide, slideMomentsInMilliseconds),
    start(),
  ]);
  const [buttonStartTime, panelStartTime] = startTimes;
  expect(sliders).toEqual(['button', 'panel']);
  expect(startTimes).toEqual([expect.any(Number), expect.any(Number)]);
  expect(buttonStartTime).toBe(panelStartTime);
  expect(Math.max(...distances) - Math.min(...distances)).toBeLessThanOrEqual(
    SLIDE_TOLERANCE_IN_PIXELS,
  );
}

async function measureSlide(edge: Element, moments: ReadonlyArray<number>): Promise<SlideMeasure> {
  const panel = document.querySelector('[data-part="cart-dialog"]') ?? edge;
  const currentSlides = (): Animation[] =>
    [edge, panel].flatMap((element) =>
      element
        .getAnimations()
        .filter(
          (animation) =>
            animation instanceof CSSTransition && animation.transitionProperty === 'transform',
        ),
    );
  if (currentSlides().length === 0) {
    await new Promise<void>((resolve) => {
      const finish = (event: Event): void => {
        if (event instanceof TransitionEvent && event.propertyName === 'transform') {
          edge.removeEventListener('transitionrun', finish);
          resolve();
        }
      };
      edge.addEventListener('transitionrun', finish);
    });
  }
  const slides = currentSlides();
  const startTimes = slides.map((slide) => slide.startTime);
  for (const slide of slides) {
    slide.pause();
  }
  const distances = moments.map((moment) => {
    for (const slide of slides) {
      slide.currentTime = moment;
    }
    return panel.getBoundingClientRect().left - edge.getBoundingClientRect().right;
  });
  for (const [index, slide] of slides.entries()) {
    slide.startTime = startTimes[index] ?? null;
  }
  const sliders = slides.map(({ effect }) =>
    effect instanceof KeyframeEffect && effect.target === edge ? 'button' : 'panel',
  );
  return { distances, sliders, startTimes };
}

type SlideMeasure = { distances: number[]; sliders: string[]; startTimes: (CSSNumberish | null)[] };

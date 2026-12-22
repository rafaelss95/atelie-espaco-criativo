import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { cartDialog, openCart, sideCartButton } from '#tests/browser/helpers/cart';
import { TRANSPARENT } from '#tests/browser/helpers/colors';
import { settle } from '#tests/browser/helpers/motion';

const SLIDE_STEP_IN_MILLISECONDS = 30;
const SLIDE_TOLERANCE_IN_PIXELS = 2;
const emptyMeasure: SlideMeasure = { distances: [], sliders: [], startTimes: [] };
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
  const watch = await page
    .locator('[data-part="cart-edge"]')
    .evaluateHandle(watchSlide, slideMomentsInMilliseconds);
  await start();
  await page.waitForFunction(({ measure }) => measure != null, watch);
  const { measure } = await watch.jsonValue();
  const { distances, sliders, startTimes } = measure ?? emptyMeasure;
  const [buttonStartTime, panelStartTime] = startTimes;
  expect(sliders).toEqual(['button', 'panel']);
  expect(startTimes).toEqual([expect.any(Number), expect.any(Number)]);
  expect(buttonStartTime).toBe(panelStartTime);
  expect(Math.max(...distances) - Math.min(...distances)).toBeLessThanOrEqual(
    SLIDE_TOLERANCE_IN_PIXELS,
  );
}

function watchSlide(edge: Element, moments: ReadonlyArray<number>): SlideWatch {
  const panel = document.querySelector('[data-part="cart-dialog"]') ?? edge;
  const watch: SlideWatch = { measure: null };
  const measureSlide = (event: Event): void => {
    if (!(event instanceof TransitionEvent) || event.propertyName !== 'transform') {
      return;
    }
    edge.removeEventListener('transitionrun', measureSlide);
    const slides = [edge, panel].flatMap((element) =>
      element
        .getAnimations()
        .filter(
          (animation) =>
            animation instanceof CSSTransition && animation.transitionProperty === 'transform',
        ),
    );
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
    watch.measure = { distances, sliders, startTimes };
  };
  edge.addEventListener('transitionrun', measureSlide);
  return watch;
}

type SlideMeasure = { distances: number[]; sliders: string[]; startTimes: (CSSNumberish | null)[] };

type SlideWatch = { measure: SlideMeasure | null };

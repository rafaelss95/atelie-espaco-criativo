import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { settlePage } from '#tests/browser/helpers/motion';
import { scrollToEnd } from '#tests/browser/helpers/scroll';
import { desktopViewport, phoneViewport } from '#tests/browser/helpers/viewports';

const STILL_IN_PIXELS = 1.5;
const WATCH_IN_MILLISECONDS = 700;

for (const viewport of [desktopViewport, phoneViewport]) {
  const size = `${String(viewport.width)} pixels`;

  test(`an answer moves nothing at the end of the page at ${size}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await scrollToEnd(page);
    await expect(page.locator('[data-part="footer"]')).toHaveAttribute('data-in');
    const delivery = question(page, copy.text.faqDeliveryQuestion);
    await expectStillness(page, delivery);
    await expect(answerOf(page, copy.text.faqDeliveryQuestion)).toBeVisible();
    await scrollToEnd(page);
    await expectStillness(page, delivery);
    await expect(answerOf(page, copy.text.faqDeliveryQuestion)).toBeHidden();
  });

  test(`a question stays in place when one above it closes at ${size}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const material = question(page, copy.text.faqMaterialQuestion);
    await question(page, copy.text.faqArtApprovalQuestion).click();
    await expect(answerOf(page, copy.text.faqArtApprovalQuestion)).toBeVisible();
    await material.scrollIntoViewIfNeeded();
    await expectStillness(page, material);
    await expect(answerOf(page, copy.text.faqArtApprovalQuestion)).toBeHidden();
    await expect(answerOf(page, copy.text.faqMaterialQuestion)).toBeVisible();
  });
}

function answerOf(page: Page, text: string): Locator {
  return page
    .locator('[data-part="faq-item"]')
    .filter({ hasText: text })
    .locator('[data-part="faq-answer"]');
}

async function expectStillness(page: Page, tapped: Locator): Promise<void> {
  await settlePage(page);
  const [moves] = await Promise.all([
    tapped.evaluate(watchMoves, WATCH_IN_MILLISECONDS),
    tapped.click(),
  ]);
  expect(moves.length).toBeGreaterThan(0);
  expect(Math.max(...moves)).toBeLessThan(STILL_IN_PIXELS);
}

function question(page: Page, text: string): Locator {
  return page.locator('[data-part="faq-item"]').filter({ hasText: text }).locator('summary');
}

function watchMoves(tapped: Element, duration: number): Promise<number[]> {
  const footer = document.querySelector('[data-part="footer"]');
  const main = document.querySelector('main');
  const toTop = document.querySelector('[data-part="to-top"]');
  const readPlaces = (): number[] => [
    footer?.getBoundingClientRect().top ?? 0,
    main?.getBoundingClientRect().bottom ?? 0,
    tapped.getBoundingClientRect().top,
    toTop?.getBoundingClientRect().top ?? 0,
  ];
  let start: number[] = [];
  const moves: number[] = [];
  const { promise, resolve } = Promise.withResolvers<number[]>();
  let startTime = 0;
  const measure = (): void => {
    const distances = readPlaces().map((place, index) => Math.abs(place - (start[index] ?? 0)));
    moves.push(Math.max(...distances));
    if (performance.now() - startTime < duration) {
      requestAnimationFrame(measure);
      return;
    }
    resolve(moves);
  };
  document.addEventListener(
    'click',
    () => {
      start = readPlaces();
    },
    { capture: true, once: true },
  );
  document.addEventListener(
    'click',
    () => {
      startTime = performance.now();
      requestAnimationFrame(measure);
    },
    { once: true },
  );
  return promise;
}

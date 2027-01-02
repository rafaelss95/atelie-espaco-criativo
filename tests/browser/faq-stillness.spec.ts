import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { settlePage } from '#tests/browser/helpers/motion';
import { scrollToEnd } from '#tests/browser/helpers/scroll';
import { desktopViewport, phoneViewport } from '#tests/browser/helpers/viewports';

const STILL_IN_PIXELS = 1.5;
const WATCH_IN_MILLISECONDS = 700;

for (const viewport of [desktopViewport, phoneViewport]) {
  const size = `${String(viewport.width)} pixels`;

  test(`an answer moves nothing around it at the end of the page at ${size} @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await scrollToEnd(page);
    await expect(page.locator('[data-part="footer"]')).toHaveAttribute('data-in');
    const delivery = question(page, copy.text.faqDeliveryQuestion);
    await expectSteadyOpening(page, delivery);
    await expectWholeAnswer(page, copy.text.faqDeliveryQuestion);
    await expectStillness(page, delivery);
    await expect(answerOf(page, copy.text.faqDeliveryQuestion)).toBeHidden();
  });

  test(`a question shows its whole answer when one above it closes at ${size} @no-tablet`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const material = question(page, copy.text.faqMaterialQuestion);
    await question(page, copy.text.faqArtApprovalQuestion).click();
    await expect(answerOf(page, copy.text.faqArtApprovalQuestion)).toBeVisible();
    await material.scrollIntoViewIfNeeded();
    await expectSteadyOpening(page, material);
    await expect(answerOf(page, copy.text.faqArtApprovalQuestion)).toBeHidden();
    await expectWholeAnswer(page, copy.text.faqMaterialQuestion);
  });
}

function answerOf(page: Page, text: string): Locator {
  return page
    .locator('[data-part="faq-item"]')
    .filter({ hasText: text })
    .locator('[data-part="faq-answer"]');
}

async function expectSteadyOpening(page: Page, tapped: Locator): Promise<void> {
  const moves = await movesOf(page, tapped);
  expect(Math.max(...moves.map(({ around }) => around))).toBeLessThan(STILL_IN_PIXELS);
  expect(Math.max(...moves.map(({ down }) => down))).toBeLessThan(STILL_IN_PIXELS);
}

async function expectStillness(page: Page, tapped: Locator): Promise<void> {
  const moves = await movesOf(page, tapped);
  const distances = moves.flatMap(({ around, down }) => [around, Math.abs(down)]);
  expect(Math.max(...distances)).toBeLessThan(STILL_IN_PIXELS);
}

async function expectWholeAnswer(page: Page, text: string): Promise<void> {
  const item = page.locator('[data-part="faq-item"]').filter({ hasText: text });
  await expect(answerOf(page, text)).toBeVisible();
  const card = await boxOf(item);
  const main = await boxOf(page.getByRole('main'));
  const footer = await boxOf(page.locator('[data-part="footer"]'));
  expect(card.y).toBeGreaterThanOrEqual(main.y);
  expect(card.y + card.height).toBeLessThanOrEqual(footer.y);
}

async function movesOf(page: Page, tapped: Locator): Promise<ReadonlyArray<Move>> {
  await tapped.hover();
  await settlePage(page);
  const [moves] = await Promise.all([
    page
      .getByRole('main')
      .or(tapped)
      .or(page.locator('[data-part="footer"], [data-part="back-to-top"]'))
      .evaluateAll(watchMoves, WATCH_IN_MILLISECONDS),
    tapped.click(),
  ]);
  expect(moves.length).toBeGreaterThan(0);
  return moves;
}

function question(page: Page, text: string): Locator {
  return page.locator('[data-part="faq-item"]').filter({ hasText: text }).locator('summary');
}

function watchMoves(
  [main, tapped, footer, backToTop]: ReadonlyArray<Element>,
  duration: number,
): Promise<Move[]> {
  if (main == null || tapped == null || footer == null || backToTop == null) {
    throw new TypeError('The page misses a part to watch.');
  }
  const readPlaces = (): ReadonlyArray<number> => [
    footer.getBoundingClientRect().top,
    main.getBoundingClientRect().bottom,
    backToTop.getBoundingClientRect().top,
  ];
  let startPlaces: ReadonlyArray<number> = [];
  let startTop = 0;
  const moves: Move[] = [];
  const { promise, resolve } = Promise.withResolvers<Move[]>();
  let startTime = 0;
  const measure = (): void => {
    const distances = readPlaces().map((place, index) =>
      Math.abs(place - (startPlaces[index] ?? 0)),
    );
    const down = tapped.getBoundingClientRect().top - startTop;
    moves.push({ around: Math.max(...distances), down });
    if (performance.now() - startTime < duration) {
      requestAnimationFrame(measure);
      return;
    }
    resolve(moves);
  };
  document.addEventListener(
    'click',
    () => {
      startPlaces = readPlaces();
      startTop = tapped.getBoundingClientRect().top;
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

type Move = { around: number; down: number };

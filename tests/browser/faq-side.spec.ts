import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { settlePage } from '#tests/browser/helpers/motion';
import { scrollToEnd } from '#tests/browser/helpers/scroll';
import { desktopViewport } from '#tests/browser/helpers/viewports';

const STILL_IN_PIXELS = 1.5;
const WATCH_IN_MILLISECONDS = 700;
const questions = [
  copy.text.faqOrderQuestion,
  copy.text.faqMaterialQuestion,
  copy.text.faqDeliveryQuestion,
  copy.text.faqDeliveryQuestion,
  copy.text.faqNamesPerKitQuestion,
];

test('the first question comes with its answer', async ({ page }) => {
  await page.goto('/');
  const items = page.locator('[data-part="faq-item"]');
  await expect(items.first()).toHaveAttribute('open');
  await expect(page.locator('[data-part="faq-item"][open]')).toHaveCount(1);
});

test('the children stay still while the questions open and close on a wide screen', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  await page.goto('/');
  await page.locator('[data-part="faq-layout"]').scrollIntoViewIfNeeded();
  await expectStillSide(page);
  await scrollToEnd(page);
  await expectStillSide(page);
});

async function expectStillSide(page: Page): Promise<void> {
  const side = page.locator('[data-part="faq-side"]');
  for (const text of questions) {
    const question = page
      .locator('[data-part="faq-item"]')
      .filter({ hasText: text })
      .locator('summary');
    await question.hover();
    await settlePage(page);
    const [distance] = await Promise.all([
      side.evaluate(watchDistance, WATCH_IN_MILLISECONDS),
      question.click(),
    ]);
    expect(distance, text).toBeLessThan(STILL_IN_PIXELS);
  }
}

function watchDistance(side: Element, duration: number): Promise<number> {
  const { promise, resolve } = Promise.withResolvers<number>();
  const topOfSide = (): number => side.getBoundingClientRect().top;
  const watchFromClick = (): void => {
    const startTime = performance.now();
    const startTop = topOfSide();
    let distance = 0;
    const measure = (): void => {
      distance = Math.max(distance, Math.abs(topOfSide() - startTop));
      if (performance.now() - startTime < duration) {
        requestAnimationFrame(measure);
        return;
      }
      resolve(distance);
    };
    measure();
  };
  document.addEventListener('click', watchFromClick, { capture: true, once: true });
  return promise;
}

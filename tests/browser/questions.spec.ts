import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { shopMapHref } from '#source/map-href';
import { addressText } from '#source/shop';
import { boxOf, screenOf } from '#tests/browser/helpers/boxes';

const WIDTH_TOLERANCE_IN_PIXELS = 60;

test('one question opens at a time and the answer moves in', async ({ page }) => {
  await page.goto('/');
  const items = page.locator('[data-part="faq-item"]');
  const first = items.filter({ hasText: copy.text.faqOrderQuestion });
  const second = items.filter({ hasText: copy.text.faqMaterialQuestion });
  await expect(first).toHaveAttribute('open', '');
  await expect(first.locator('[data-part="faq-answer"]')).toBeVisible();
  await second.locator('summary').click();
  await expect.poll(() => animationCount(second)).toBeGreaterThan(0);
  await expect(second.locator('[data-part="faq-answer"]')).toBeVisible();
  await expect(first).not.toHaveAttribute('open', '');
  await expect(first.locator('[data-part="faq-answer"]')).toBeHidden();
});

test('a question reacts to the pointer and to the keyboard @mouse', async ({ page }) => {
  await page.goto('/');
  const question = page.locator('[data-part="faq-item"]').first();
  await question.scrollIntoViewIfNeeded();
  await question.hover();
  await expect.poll(() => animationCount(question)).toBeGreaterThan(0);
  const summary = question.locator('summary');
  await summary.press('Shift');
  await expect(summary).toBeFocused();
  await expect(summary).not.toHaveCSS('outline-style', 'none');
});

test('only the address of the pickup opens the map, in another tab', async ({ page }) => {
  await page.goto('/');
  const item = page.locator('[data-part="faq-item"]', { hasText: copy.text.faqDeliveryQuestion });
  await item.locator('summary').click();
  const link = item.getByRole('link');
  await expect(link).toHaveText(addressText());
  await expect(link).toHaveAttribute('href', shopMapHref());
  await expect(link).toHaveAttribute('target', '_blank');
});

test('the questions use the full width of a phone @no-tablet @touch', async ({ page }) => {
  await page.goto('/');
  const question = await boxOf(page.locator('[data-part="faq-item"]').first());
  const screen = await screenOf(page);
  expect(screen.width - question.width).toBeLessThanOrEqual(WIDTH_TOLERANCE_IN_PIXELS);
});

function animationCount(locator: Locator): Promise<number> {
  return locator.evaluate(countAnimations);
}

function countAnimations(element: Element): number {
  const animations = element.getAnimations({ subtree: true });
  return animations.length;
}

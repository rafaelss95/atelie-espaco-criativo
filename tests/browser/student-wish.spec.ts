import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy, labelOrderStudent, labelOrderTotal } from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { holdScripts } from '#tests/browser/helpers/hold-files';
import { movedParts, watchMoves } from '#tests/browser/helpers/moves';
import { orderMessage } from '#tests/browser/helpers/order-message';
import { studentOf, totalOf } from '#tests/browser/helpers/student-checkbox';

const FIRST_SCREEN_SHARE = 0.5;
const KIT_NAME = 'Kit Básico';
const KIT_PATH = '/catalogo/kit-basico';
const KIT_TOTAL = 'R$ 32,90';
const KIT_TOTAL_WITH_STUDENT = 'R$ 60,90';
const STICKER_PATH = '/catalogo/adesivo-de-vinil';
const STICKER_TOTAL_WITH_STUDENT = 'R$ 35,00';

test('the card of the extra tells its price and leads to the kits @safari', async ({ page }) => {
  await page.goto('/');
  await expect(cardOf(page)).toContainText('+ R$ 28,00 em qualquer item');
  await chooseLabels(page);
  await expectKits(page);
});

test('a touch on a child of the card leads to the kits too @safari', async ({ page }) => {
  await page.goto('/');
  await cardOf(page).locator('[data-part="label-with-student"]').first().click();
  await expectKits(page);
  await openKit(page);
  await expect(studentOf(page)).toBeChecked();
});

test('the card of the extra shows that all of it can be clicked @mouse', async ({ page }) => {
  await page.goto('/');
  await expect(cardOf(page)).toHaveCSS('cursor', 'pointer');
});

test('an item opened after the card has the extra in its total and in its order @safari', async ({
  page,
}) => {
  await page.goto('/');
  await chooseLabels(page);
  await openKit(page);
  await expect(studentOf(page)).toBeChecked();
  await expect(totalOf(page)).toHaveText(KIT_TOTAL_WITH_STUDENT);
  await expect(page.locator('[data-part="order-bar"]')).toContainText(KIT_TOTAL_WITH_STUDENT);
  const message = await orderMessage(page);
  expect(message).toContain(labelOrderStudent('Aluninho R$ 28,00'));
  expect(message).toContain(labelOrderTotal(KIT_TOTAL_WITH_STUDENT));
});

test('an item opened without the card has no extra', async ({ page }) => {
  await page.goto('/');
  await openKit(page);
  await expect(studentOf(page)).not.toBeChecked();
  await expect(totalOf(page)).toHaveText(KIT_TOTAL);
});

test('the extra that came from the card stays in the next item', async ({ page }) => {
  await page.goto('/');
  await chooseLabels(page);
  await openKit(page);
  await expect(studentOf(page)).toBeChecked();
  await page.goto(STICKER_PATH);
  await expect(studentOf(page)).toBeChecked();
  await expect(totalOf(page)).toHaveText(STICKER_TOTAL_WITH_STUDENT);
});

test('the extra that the visitor takes out stays out of the next item', async ({ page }) => {
  await page.goto('/');
  await chooseLabels(page);
  await openKit(page);
  await studentOf(page).uncheck();
  await expect(totalOf(page)).toHaveText(KIT_TOTAL);
  await page.goto(STICKER_PATH);
  await expect(studentOf(page)).not.toBeChecked();
});

test('the extra that the visitor puts back stays in the next item', async ({ page }) => {
  await page.goto('/');
  await chooseLabels(page);
  await openKit(page);
  await studentOf(page).uncheck();
  await studentOf(page).check();
  await page.goto(STICKER_PATH);
  await expect(studentOf(page)).toBeChecked();
});

test('the extra chosen in an item stays out of the next one without the card', async ({ page }) => {
  await page.goto('/');
  await openKit(page);
  await studentOf(page).check();
  await page.goto(STICKER_PATH);
  await expect(studentOf(page)).not.toBeChecked();
});

test('an item opens with the extra already pink and nothing fades in sight @mouse', async ({
  page,
}) => {
  await watchMoves(page);
  await page.goto('/');
  await chooseLabels(page);
  await openKit(page);
  await expect(studentOf(page)).toBeChecked();
  await expect(page.locator('[data-part="checkbox-box"]')).toHaveCSS('stroke-dashoffset', '0px');
  expect(await movedParts(page)).not.toContain('student-checkbox');
});

test('an item opened after the card never shows its price without the extra @safari', async ({
  page,
}) => {
  await page.addInitScript(watchPrice, KIT_TOTAL);
  await page.goto('/');
  await chooseLabels(page);
  await openKit(page);
  await expect(totalOf(page)).toHaveText(KIT_TOTAL_WITH_STUDENT);
  await expect(page.locator('html')).not.toHaveAttribute('data-bare-price');
});

test('an item that loads again has the extra before the scripts arrive @safari', async ({
  page,
}) => {
  await page.goto('/');
  await chooseLabels(page);
  await openWithoutScripts(page);
  await expect(studentOf(page)).toBeChecked();
  await expect(totalOf(page)).toHaveText(KIT_TOTAL_WITH_STUDENT);
  await expect(page.locator('[data-part="former-total"]')).toContainText('R$ 64,50');
  await expect(page.locator('[data-part="order-bar"]')).toContainText(KIT_TOTAL_WITH_STUDENT);
});

test('an item that loads again without the extra never shows it before the scripts arrive', async ({
  page,
}) => {
  await page.goto('/');
  await chooseLabels(page);
  await openKit(page);
  await studentOf(page).uncheck();
  await openWithoutScripts(page);
  await expect(totalOf(page)).toHaveText(KIT_TOTAL);
  await expect(studentOf(page)).not.toBeChecked();
});

function cardOf(page: Page): Locator {
  return page.locator('[data-part="student-call"]');
}

async function chooseLabels(page: Page): Promise<void> {
  await cardOf(page).getByRole('link', { name: copy.text.studentChoose }).click();
}

async function expectKits(page: Page): Promise<void> {
  const kits = page.locator('[data-part="kits"]');
  const { height } = page.viewportSize() ?? { height: 0 };
  await expect(kits).toBeInViewport();
  await expect(async () => {
    const { y: top } = await boxOf(kits);
    expect(top).toBeLessThan(height * FIRST_SCREEN_SHARE);
  }).toPass();
}

async function openKit(page: Page): Promise<void> {
  await page.getByRole('link', { name: KIT_NAME }).click();
  await expect(page.locator('[data-part="item-summary-title"]')).toHaveText(KIT_NAME);
}

async function openWithoutScripts(page: Page): Promise<void> {
  await holdScripts(page);
  await page.goto(KIT_PATH, { waitUntil: 'commit' });
  await expect(page.locator('[data-part="order-total"]')).toBeAttached();
}

function watchPrice(barePrice: string): void {
  const look = (): void => {
    const parts = document.createTreeWalker(document, NodeFilter.SHOW_ELEMENT);
    while (parts.nextNode() != null) {
      const part = parts.currentNode;
      if (
        part instanceof HTMLElement &&
        part.dataset.part === 'chosen-total' &&
        part.textContent.trim() === barePrice
      ) {
        document.documentElement.toggleAttribute('data-bare-price', true);
      }
    }
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
}

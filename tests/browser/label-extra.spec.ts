import type { Locator, Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { copy, labelOrderExtra, labelOrderTotal, schoolLabelPrice } from '#source/copy';
import { activeSchoolLabels } from '#source/school-labels';
import { saveTheme, ThemeName } from '#tests/browser/helpers/themes';
import { phoneViewport } from '#tests/browser/helpers/viewports';

const EXTRA_LINE = labelOrderExtra('Aluninho R$ 28,00');
const KIT_PATH = '/etiquetas/kit-basico';
const STICKER_PATH = '/etiquetas/adesivo-de-vinil';
const labels = await activeSchoolLabels();

test('every label offers the extra and leaves it out at first', async ({ page }) => {
  for (const { slug } of labels) {
    await page.goto(`/etiquetas/${slug}`);
    await expect(extraOf(page)).not.toBeChecked();
  }
});

test('an order without the extra has no line for it', async ({ page }) => {
  await page.goto(KIT_PATH);
  await expect.poll(() => orderMessage(page)).toContain(schoolLabelPrice('R$ 32,90'));
  expect(await orderMessage(page)).not.toContain('Adicional');
  expect(await orderMessage(page)).not.toContain('Total');
});

test('the extra adds its price to both prices of the page @safari', async ({ page }) => {
  await page.goto(KIT_PATH);
  await extraOf(page).check();
  const summary = page.locator('[data-part="school-label-summary"]');
  await expect(summary).toContainText('De R$ 64,50 por apenas');
  await expect(summary).toContainText('R$ 60,90');
});

test('the bar of a phone shows the price with the extra', async ({ page }) => {
  await page.setViewportSize(phoneViewport);
  await page.goto(KIT_PATH);
  await extraOf(page).check();
  await expect(page.locator('[data-part="order-bar"]')).toContainText('R$ 60,90');
});

test('the order carries the extra and the total @safari', async ({ page }) => {
  await page.goto(KIT_PATH);
  await extraOf(page).check();
  await expect.poll(() => orderMessage(page)).toContain(EXTRA_LINE);
  const message = await orderMessage(page);
  expect(message).toContain(schoolLabelPrice('R$ 32,90'));
  expect(message).toContain(labelOrderTotal('R$ 60,90'));
});

test('the total follows another amount with the extra', async ({ page }) => {
  await page.goto(STICKER_PATH);
  await extraOf(page).check();
  await page.getByRole('radio', { name: '5 unidades' }).check();
  await expect.poll(() => orderMessage(page)).toContain(labelOrderTotal('R$ 42,00'));
});

test('the price goes back when the extra leaves', async ({ page }) => {
  await page.goto(STICKER_PATH);
  await extraOf(page).check();
  await extraOf(page).uncheck();
  await expect(page.locator('[data-part="school-label-summary"]')).toContainText('R$ 7,00');
  await expect.poll(() => orderMessage(page)).not.toContain(EXTRA_LINE);
});

test('a tap on the picture picks the extra', async ({ page }) => {
  await page.goto(STICKER_PATH);
  await page.locator('[data-part="label-extra"]').click();
  await expect(extraOf(page)).toBeChecked();
});

test('the colors of the extra change at once, so its price never fades away', async ({ page }) => {
  await page.goto(STICKER_PATH);
  await extraOf(page).check();
  expect(await movingColors(page.locator('[data-part="label-extra-foot"]'))).toEqual([]);
});

test('the question of the extra fits in one line @safari', async ({ page }) => {
  await page.goto(STICKER_PATH);
  await expect.poll(() => page.getByText(copy.text.labelExtraQuestion).evaluate(linesOf)).toBe(1);
});

test('the home page shows the extra with nothing to click', async ({ page }) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: copy.text.labelExtraHeading });
  await expect(section).toContainText('+ R$ 28,00 em qualquer item');
  await expect(section.locator('a, button, input, [tabindex]')).toHaveCount(0);
});

for (const theme of Object.values(ThemeName)) {
  test(`the chosen extra is readable in the ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await saveTheme(page, theme);
    await page.goto(STICKER_PATH);
    await extraOf(page).check();
    const { violations } = await new AxeBuilder({ page })
      .include('[data-part="label-extra"]')
      .analyze();
    expect(violations).toEqual([]);
  });
}

function extraOf(page: Page): Locator {
  return page.getByRole('checkbox', { name: copy.text.labelExtraAdd });
}

function linesOf(element: Element): number {
  const { height } = element.getBoundingClientRect();
  return Math.round(height / Number(getComputedStyle(element).lineHeight.replace('px', '')));
}

function movingColors(foot: Locator): Promise<string[]> {
  return foot.evaluate((element) =>
    element
      .getAnimations({ subtree: true })
      .flatMap((animation) =>
        animation instanceof CSSTransition && animation.transitionProperty.includes('color')
          ? [animation.transitionProperty]
          : [],
      ),
  );
}

async function orderMessage(page: Page): Promise<string> {
  const link = page.locator('[data-part="label-order-link"]');
  const address = new URL((await link.getAttribute('href')) ?? '');
  return address.searchParams.get('text') ?? '';
}

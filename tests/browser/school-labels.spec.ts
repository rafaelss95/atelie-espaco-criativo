import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import {
  copy,
  productOrderWhatsApp,
  schoolLabelClass,
  schoolLabelSchool,
  schoolLabelTheme,
} from '#source/copy';
import { addToCart, closeCart, openCart } from '#tests/browser/helpers/cart';
import { reachableLink } from '#tests/browser/helpers/navigation';

const CHILD_NAME = 'Helena';
const CLASS_NAME = 'Jardim';
const SCHOOL_NAME = 'Escola Azul';

test('the home page leads to the school labels', async ({ page }) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: copy.text.schoolLabelsHeading });
  await section.getByRole('link', { name: copy.text.schoolLabelsLink }).click();
  await expect(page).toHaveURL(/\/etiquetas$/u);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(copy.text.schoolLabelsHeading);
});

test('the navigation marks the page of the school labels', async ({ page }) => {
  await page.goto('/');
  const link = await reachableLink(page, copy.text.schoolLabelsNavigationLabel);
  await link.click();
  await expect(page).toHaveURL(/\/etiquetas$/u);
  await expect(page.locator('[data-part="site-navigation"] [aria-current="page"]')).toHaveText(
    copy.text.schoolLabelsNavigationLabel,
  );
});

test('every picture of a theme loads', async ({ page }) => {
  await page.goto('/etiquetas');
  const pictures = page.getByRole('group').getByRole('img');
  await expect(pictures.first()).toBeVisible();
  for (const picture of await pictures.all()) {
    await picture.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        picture.evaluate((element) =>
          element instanceof HTMLImageElement ? element.naturalWidth : 0,
        ),
      )
      .toBeGreaterThan(0);
  }
});

test('the quote carries the details even with a kit in the cart', async ({ page }) => {
  await page.goto('/produtos/tubete');
  await addToCart(page);
  await openCart(page);
  await closeCart(page);
  await page.goto('/etiquetas');
  await fillLabel(page);
  const link = page.getByRole('link', { name: copy.text.schoolLabelQuoteButton });
  const address = new URL((await link.getAttribute('href')) ?? '');
  const message = address.searchParams.get('text') ?? '';
  for (const line of [
    productOrderWhatsApp(copy.text.schoolLabelsHeading),
    schoolLabelClass(CLASS_NAME),
    schoolLabelSchool(SCHOOL_NAME),
    schoolLabelTheme(copy.text.schoolLabelUnicorn),
  ]) {
    expect(message).toContain(line);
  }
  expect(message).toContain(CHILD_NAME);
});

async function fillLabel(page: Page): Promise<void> {
  const main = page.getByRole('main');
  await main.getByRole('radio', { name: copy.text.schoolLabelUnicorn }).check();
  await main.getByLabel(copy.text.nameLabel, { exact: true }).fill(CHILD_NAME);
  await main.getByLabel(copy.text.schoolClassLabel, { exact: true }).fill(CLASS_NAME);
  await main.getByLabel(copy.text.schoolLabel, { exact: true }).fill(SCHOOL_NAME);
}

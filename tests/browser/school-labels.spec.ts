import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import {
  copy,
  productOrderWhatsApp,
  schoolLabelClass,
  schoolLabelMaterial,
  schoolLabelPrice,
  schoolLabelSize,
  schoolLabelTheme,
} from '#source/copy';
import { boxOf } from '#tests/browser/helpers/boxes';
import { addToCart, cartOpener, closeCart, openCart } from '#tests/browser/helpers/cart';
import { settle } from '#tests/browser/helpers/motion';
import { reachableLink } from '#tests/browser/helpers/navigation';

const CHILD_NAME = 'Helena';
const CLASS_NAME = 'Jardim';
const KIT_NAME = 'Kit 1 Básico';
const KIT_PATH = '/etiquetas/kit-basico';
const THEME_NAME = 'Capivara';
const ZOOM_MINIMUM_RATIO = 2;

test('the home page leads to the school labels', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('main');
  await main.getByRole('link', { name: copy.text.schoolLabelsLink }).click();
  await expect(page).toHaveURL(/\/etiquetas$/u);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(copy.text.schoolLabelsHeading);
});

test('no page links to the party products', async ({ page }) => {
  for (const path of ['/', '/404.html', '/etiquetas', KIT_PATH]) {
    await page.goto(path);
    await expect(page.locator('a[href^="/catalogo"], a[href^="/produtos"]')).toHaveCount(0);
    await expect(cartOpener(page)).toBeHidden();
  }
});

test('a tap on a label opens its own address', async ({ page }) => {
  await page.goto('/etiquetas');
  await page.getByRole('main').getByRole('link', { name: KIT_NAME }).click();
  await expect(page).toHaveURL(new RegExp(`${KIT_PATH}$`, 'u'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(KIT_NAME);
});

test('every label has a page of its own with its price', async ({ page }) => {
  await page.goto('/etiquetas');
  const labels = page.locator('[data-part="school-label-link"]');
  await expect(labels).not.toHaveCount(0);
  const addresses: string[] = [];
  for (const label of await labels.all()) {
    addresses.push((await label.getAttribute('href')) ?? '');
  }
  for (const address of addresses) {
    await page.goto(address);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('main')).toContainText('R$');
  }
});

test('the order of a sheet carries the chosen material and size', async ({ page }) => {
  await page.goto('/etiquetas/cartela-avulsa');
  const main = page.getByRole('main');
  await main.getByRole('radio', { name: 'Vinil lavável' }).check();
  await main.getByRole('radio', { name: '40 etiquetas P' }).check();
  const message = await quoteMessage(page);
  expect(message).toContain(schoolLabelMaterial('Vinil lavável R$ 28,00'));
  expect(message).toContain(schoolLabelSize('40 etiquetas P'));
});

test('the picture grows around the tap and goes back', async ({ page }) => {
  await page.goto(KIT_PATH);
  const frame = page.locator('[data-part="zoom-frame"]');
  const before = await boxOf(frame);
  await page.getByRole('button', { name: copy.text.zoomInLabel }).click();
  const button = page.getByRole('button', { name: copy.text.zoomOutLabel });
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect
    .poll(async () => {
      const box = await boxOf(button);
      return before.x - box.x;
    })
    .toBeGreaterThan(0);
  await settle(button);
  const zoomed = await boxOf(button);
  expect(zoomed.width).toBeGreaterThan(before.width * ZOOM_MINIMUM_RATIO);
  const after = await boxOf(frame);
  expect(after.width).toBe(before.width);
  expect(after.height).toBe(before.height);
  await button.press('Enter');
  await expect(page.getByRole('button', { name: copy.text.zoomInLabel })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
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
  const pictures = page.getByRole('main').getByRole('img');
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
  await page.goto(KIT_PATH);
  await fillLabel(page);
  const message = await quoteMessage(page);
  for (const line of [
    productOrderWhatsApp(KIT_NAME),
    schoolLabelClass(CLASS_NAME),
    schoolLabelPrice('R$ 32,90'),
    schoolLabelTheme(THEME_NAME),
  ]) {
    expect(message).toContain(line);
  }
  expect(message).toContain(CHILD_NAME);
});

async function fillLabel(page: Page): Promise<void> {
  const main = page.getByRole('main');
  await main.getByLabel(copy.text.fullNameLabel).fill(CHILD_NAME);
  await main.getByLabel(copy.text.schoolClassLabel, { exact: true }).fill(CLASS_NAME);
  await main.getByLabel(copy.text.schoolLabelThemeLabel, { exact: true }).fill(THEME_NAME);
}

async function quoteMessage(page: Page): Promise<string> {
  const link = page.getByRole('link', { name: copy.text.schoolLabelQuoteButton });
  const address = new URL((await link.getAttribute('href')) ?? '');
  return address.searchParams.get('text') ?? '';
}

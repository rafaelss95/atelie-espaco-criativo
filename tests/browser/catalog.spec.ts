import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxesOf, boxOf, overlappingPairs } from '#tests/browser/helpers/boxes';
import { TRANSPARENT } from '#tests/browser/helpers/colors';
import { settlePage } from '#tests/browser/helpers/motion';
import { LUXURY_KIT_PATH, productRecord } from '#tests/browser/helpers/products';
import { projectTheme, saveTheme, tokenColor } from '#tests/browser/helpers/themes';
import {
  desktopViewport,
  laptopViewport,
  narrowPhoneViewport,
  phoneViewport,
  sizeName,
} from '#tests/browser/helpers/viewports';

const EDGE_TOLERANCE_IN_PIXELS = 2;
const PRODUCT_COUNT = 18;

test('the catalog shows the products of the store', async ({ page }) => {
  await page.route('**/api/products', (route) =>
    route.fulfill({ json: { products: [productRecord()] } }),
  );
  await page.goto('/catalogo');
  const card = page.locator('[data-part="products-grid"]').getByRole('article');
  await expect(card).toHaveCount(1);
  await expect(card.getByRole('link', { name: productRecord().title })).toHaveAttribute(
    'href',
    LUXURY_KIT_PATH,
  );
  await expect(card).toContainText(productRecord().description);
  await expect(card).toContainText(productRecord().includes);
  await expect(card.locator('[data-part="price-unit-line"]')).toContainText('R$ 11,40 por peça');
  const [image] = productRecord().images;
  await expect(card.getByRole('img', { name: image?.alt ?? '' })).toHaveAttribute(
    'src',
    image?.src ?? '',
  );
});

for (const path of ['/catalogo', '/catalogo/']) {
  test(`every picture of ${path} loads`, async ({ page }) => {
    await page.goto(path);
    const pictures = page.locator('[data-part="products-grid"] [data-part="product-image"]');
    await expect(pictures).toHaveCount(PRODUCT_COUNT);
    for (const picture of await pictures.all()) {
      await picture.scrollIntoViewIfNeeded();
      await expect(picture).toBeVisible();
      await expect
        .poll(() => picture.evaluate((element: HTMLImageElement) => element.naturalWidth))
        .toBeGreaterThan(0);
    }
  });
}

test('the cards of the catalog stay apart', async ({ page }) => {
  await page.goto('/catalogo');
  const grid = page.locator('[data-part="products-grid"]');
  await expect(grid.getByRole('article').first()).toBeVisible();
  const boxes = await boxesOf(grid.getByRole('article'));
  expect(overlappingPairs(boxes.map((box, index) => ({ box, name: String(index) })))).toEqual([]);
});

for (const size of [narrowPhoneViewport, phoneViewport, laptopViewport, desktopViewport]) {
  test(`the filters stay below the header while the page scrolls at ${sizeName(size)}`, async ({
    page,
  }, information) => {
    await saveTheme(page, projectTheme(information));
    await page.setViewportSize(size);
    await page.goto('/catalogo');
    const filters = page.getByRole('tablist');
    await expect(filters).toHaveCSS('position', 'sticky');
    await expect(filters).toHaveCSS('background-color', await tokenColor(page, '--color-surface'));
    await expect(filters).not.toHaveCSS('background-color', TRANSPARENT);
    await expect(filters).not.toHaveCSS('border-bottom-width', '0px');
    await page.locator('[data-part="products-grid"]').getByRole('article').last().focus();
    await page.getByRole('heading', { level: 2 }).last().scrollIntoViewIfNeeded();
    const header = await boxOf(page.getByRole('banner'));
    const box = await boxOf(filters);
    expect(box.y).toBeGreaterThanOrEqual(header.y + header.height - EDGE_TOLERANCE_IN_PIXELS);
  });
}

test('the icons of the filters line up in columns on a phone @touch', async ({ page }) => {
  await page.goto('/catalogo');
  await expect(categoryTab(page, 'Batizado')).toBeVisible();
  const columns = new Map<number, Set<number>>();
  for (const tab of await page.getByRole('tab').all()) {
    const tabBox = await boxOf(tab);
    const iconBox = await boxOf(tab.locator('svg').first());
    const column = Math.round(tabBox.x);
    columns.set(column, (columns.get(column) ?? new Set()).add(Math.round(iconBox.x)));
  }
  for (const icons of columns.values()) {
    expect(icons.size).toBe(1);
  }
});

test('a filter keeps its category in the address and after a reload', async ({ page }) => {
  await page.goto('/catalogo');
  await categoryTab(page, 'Batizado').click();
  await expect(page).toHaveURL(/filtro=batizado/u);
  await page.reload();
  await expect(categoryTab(page, 'Batizado')).toHaveAttribute('aria-selected', 'true');
  await settlePage(page);
  const cards = page.locator('[data-part="products-grid"] [data-part="product-card"]');
  await expect(cards.filter({ visible: true }).first()).toBeVisible();
  expect(await cards.filter({ visible: true }).count()).toBeLessThan(await cards.count());
});

test('the icons of the birthday and of the baptism keep their colors', async ({ page }) => {
  await page.goto('/catalogo');
  const birthday = categoryTab(page, 'Aniversário').locator('svg path').nth(1);
  const baptism = categoryTab(page, 'Batizado').locator('svg path').first();
  await expect(birthday).toHaveCSS('fill', 'rgb(226, 88, 138)');
  await expect(baptism).toHaveCSS('stroke', 'rgb(36, 114, 158)');
});

test('the way back of the catalog reads home', async ({ page }) => {
  await page.goto('/catalogo');
  await page.getByRole('main').getByRole('link', { name: copy.text.homeLinkLabel }).click();
  await expect(page).toHaveURL(/\/$/u);
});

function categoryTab(page: Page, label: string): ReturnType<Page['getByRole']> {
  return page.getByRole('tab', { name: label });
}

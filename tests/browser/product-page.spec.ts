import type { Locator, Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy, pieceCount, totalForQuantityLabel } from '#source/copy';
import { boxOf, centerOf } from '#tests/browser/helpers/boxes';
import { LUXURY_KIT_PATH, productRecord } from '#tests/browser/helpers/products';

const ALIGNMENT_TOLERANCE_IN_PIXELS = 1;
const LABEL_TOLERANCE_IN_PIXELS = 2;
const PIECE_COUNT = 25;
const TOTAL_OF_THE_COFRINHO = 'R$ 130,75';
const productFields = [
  copy.text.ageLabel,
  copy.text.eventDateLabel,
  copy.text.nameLabel,
  copy.text.observationsLabel,
];

test('the product page shows the texts and the prices of the store', async ({ page }) => {
  await page.route('**/api/products/kit-festa-luxo-meninas', (route) =>
    route.fulfill({ json: { product: productRecord() } }),
  );
  await page.goto(LUXURY_KIT_PATH);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(productRecord().title);
  const main = page.getByRole('main');
  await expect(main).toContainText(productRecord().description);
  await expect(main).toContainText(productRecord().includes);
  await expect(main.locator('[data-part="price-promotion-was"]')).toHaveText('R$ 12,00');
  await expect(main.locator('[data-part="price-promotion-now"]')).toHaveText('R$ 11,40');
});

test('the details of a product keep a space after their label', async ({ page }) => {
  await page.goto('/produtos/cofrinho');
  const details = page.getByRole('main').getByRole('listitem');
  for (const label of [
    copy.text.differentialLabel,
    copy.text.finishingLabel,
    copy.text.includesLabel,
  ]) {
    await expect(details.filter({ hasText: label })).toHaveText(new RegExp(`${label}\\s\\S`, 'u'));
  }
});

test('the label of a filled field stays above its value', async ({ page }) => {
  await page.goto('/produtos/cofrinho');
  const main = page.getByRole('main');
  await main.getByLabel(copy.text.nameLabel).fill('Helena');
  await main.getByLabel(copy.text.eventDateLabel).fill('02062027');
  await main.getByLabel(copy.text.ageLabel).focus();
  for (const label of [copy.text.eventDateLabel, copy.text.nameLabel]) {
    await expect
      .poll(() => captionDrift(main.getByText(label, { exact: true })), { message: label })
      .toBeLessThanOrEqual(LABEL_TOLERANCE_IN_PIXELS);
  }
});

test('the total follows the number of pieces', async ({ page }) => {
  await page.goto('/produtos/cofrinho');
  await page
    .getByRole('group', { name: copy.text.pieceQuantityLabel })
    .getByRole('radio', { name: pieceCount(PIECE_COUNT) })
    .press('Space');
  const offer = page.getByRole('main').locator('[data-part="price-offer"]');
  await expect(offer).toContainText(totalForQuantityLabel(PIECE_COUNT));
  await expect(offer).toContainText(TOTAL_OF_THE_COFRINHO);
});

test('the fields keep their border and their labels stay inside', async ({ page }) => {
  await page.goto(LUXURY_KIT_PATH);
  for (const label of productFields) {
    await expect(page.getByLabel(label)).toHaveCSS('border-top-width', '1px');
  }
  const field = centerOf(await boxOf(page.getByLabel(copy.text.eventDateLabel)));
  const label = centerOf(
    await boxOf(page.getByRole('main').getByText(copy.text.eventDateLabel, { exact: true })),
  );
  expect(Math.abs(field.top - label.top)).toBeLessThanOrEqual(LABEL_TOLERANCE_IN_PIXELS);
});

test('the gender comes after the name and the notes use the full row', async ({ page }) => {
  await page.goto(LUXURY_KIT_PATH);
  const age = await boxOf(page.getByLabel(copy.text.ageLabel));
  const gender = await boxOf(page.getByRole('group', { name: copy.text.genderLabel }));
  expect(gender.y).toBeGreaterThanOrEqual(age.y + age.height);
  const date = await boxOf(page.getByLabel(copy.text.eventDateLabel));
  const notes = await boxOf(page.getByLabel(copy.text.observationsLabel));
  expect(Math.abs(notes.x - date.x)).toBeLessThanOrEqual(ALIGNMENT_TOLERANCE_IN_PIXELS);
  expect(Math.abs(notes.width - date.width)).toBeLessThanOrEqual(ALIGNMENT_TOLERANCE_IN_PIXELS);
});

test('the preview shows the name once and hides the empty label', async ({ page }) => {
  await page.goto('/produtos/cofrinho');
  const art = page.locator('[data-part="product-art-live"]');
  await expect(art).toBeVisible();
  await expect(art.locator('[data-part="product-art-plate"]')).toBeHidden();
  await page.getByLabel(copy.text.nameLabel).fill('Helena');
  await expect(art.locator('[data-part="product-art-plate"]')).toBeVisible();
  await expect(art.locator('[data-part="product-art-name"]')).toHaveCount(1);
  await expect(art.locator('[data-part="product-art-name"]')).toHaveText('Helena');
});

test('a long name stays inside its label', async ({ page }) => {
  await page.goto(LUXURY_KIT_PATH);
  await page.getByLabel(copy.text.nameLabel).fill('Ana Beatriz Conceição Silva');
  await page.getByLabel(copy.text.ageLabel).fill('3');
  const art = page.locator('[data-part="product-art-live"]');
  await expect(art.locator('[data-part="product-art-name"]')).toContainText('Ana');
  await expect(async () => {
    const label = await boxOf(art.locator('[data-part="product-art-card"]'));
    const name = await boxOf(art.locator('[data-part="product-art-name"]'));
    expect(name.x).toBeGreaterThanOrEqual(label.x - ALIGNMENT_TOLERANCE_IN_PIXELS);
    expect(name.x + name.width).toBeLessThanOrEqual(
      label.x + label.width + ALIGNMENT_TOLERANCE_IN_PIXELS,
    );
  }).toPass();
});

test('the arrows of the preview sit at the middle of the picture', async ({ page }) => {
  await page.goto(LUXURY_KIT_PATH);
  const preview = kitPreview(page);
  const art = await boxOf(preview.locator('[data-part="product-art-live"]'));
  const frame = await boxOf(preview);
  expect(Math.abs(frame.width - art.width)).toBeLessThanOrEqual(ALIGNMENT_TOLERANCE_IN_PIXELS);
  await expect(preview.locator('[data-part="product-art-container"]')).toHaveCSS(
    'overflow',
    'hidden',
  );
  const previous = await boxOf(previousImage(page));
  const next = await boxOf(nextImage(page));
  expect(previous.x).toBeLessThan(next.x);
  for (const arrow of [next, previous]) {
    expect(Math.abs(centerOf(arrow).top - centerOf(art).top)).toBeLessThanOrEqual(
      ALIGNMENT_TOLERANCE_IN_PIXELS,
    );
  }
});

test('the preview has no arrows without the pictures of the store', async ({ page }) => {
  await page.route('**/api/products/kit-festa-aventura-meninos', (route) =>
    route.fulfill({ status: 404 }),
  );
  await page.goto('/produtos/kit-festa-aventura-meninos');
  await expect(nextImage(page)).toBeHidden();
  await expect(previousImage(page)).toBeHidden();
});

function kitPreview(page: Page): Locator {
  return page.getByRole('group', { name: copy.text.kitPreviewLabel });
}

function nextImage(page: Page): Locator {
  return page.getByRole('button', { name: copy.text.nextProductImageLabel });
}

function previousImage(page: Page): Locator {
  return page.getByRole('button', { name: copy.text.previousProductImageLabel });
}

function captionDrift(caption: Locator): Promise<number> {
  return caption.evaluate((element) => {
    const { height, top } = element.getBoundingClientRect();
    const fieldTop = element.previousElementSibling?.getBoundingClientRect().top ?? 0;
    const half = 0.5;
    return Math.abs(top + height * half - fieldTop);
  });
}

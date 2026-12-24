import { expect, test } from '@playwright/test';
import { copy } from '#source/copy.ts';
import { boxOf } from '#tests/browser/helpers/boxes';
import { desktopViewport, phoneViewport } from '#tests/browser/helpers/viewports';

const giftsBySlug = { chaveiro: 0, 'kit-completo': 2, 'kit-maternal': 1 };
const partsUnderPicture = {
  'cartela-avulsa': 'label-notice',
  'colecao-aluninhos': 'school-label-facts',
  'kit-basico': 'label-gift',
};

for (const [slug, giftCount] of Object.entries(giftsBySlug)) {
  test(`the page of ${slug} draws every keychain that comes as a gift`, async ({ page }) => {
    await page.goto(`/etiquetas/${slug}`);
    const facts = page.locator('[data-part="school-label-facts"]');
    await expect(facts).toBeVisible();
    await expect(facts.locator('[data-part="label-gifts"] img')).toHaveCount(giftCount);
  });
}

test('the kit lists its sizes under the price and its gift under the picture on a wide screen', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  await page.goto('/etiquetas/kit-basico');
  const facts = await boxOf(page.locator('[data-part="school-label-facts"]'));
  const form = await boxOf(page.locator('[data-part="label-form"]'));
  const gift = page.locator('[data-part="label-gifts"]').filter({ visible: true });
  const picture = await boxOf(page.locator('[data-part="school-label-picture"]').first());
  const summary = await boxOf(page.locator('[data-part="school-label-summary"]'));
  expect(facts.x).toBeGreaterThan(picture.x + picture.width);
  expect(facts.y).toBeGreaterThan(summary.y + summary.height);
  expect(facts.y + facts.height).toBeLessThan(form.y);
  await expect(gift).toHaveCount(1);
  const giftBox = await boxOf(gift);
  expect(giftBox.y).toBeGreaterThanOrEqual(picture.y + picture.height);
  expect(giftBox.x + giftBox.width).toBeLessThanOrEqual(picture.x + picture.width);
});

test('the squares of the page run behind the text under the picture on a wide screen', async ({
  page,
}) => {
  await page.setViewportSize(desktopViewport);
  for (const [slug, part] of Object.entries(partsUnderPicture)) {
    await page.goto(`/etiquetas/${slug}`);
    const contents = page.locator('[data-part="label-contents"]');
    await expect(contents).toHaveCSS('background-image', 'none');
    await expect(contents).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    const text = contents.locator(`[data-part="${part}"]`);
    await expect(text).toBeVisible();
    await expect(text).toHaveCSS('background-image', 'none');
    await expect(text).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  }
});

test('the name and the price stay between the picture and the contents on a phone', async ({
  page,
}) => {
  await page.setViewportSize(phoneViewport);
  await page.goto('/etiquetas/kit-basico');
  const facts = await boxOf(page.locator('[data-part="school-label-facts"]'));
  const picture = await boxOf(page.locator('[data-part="school-label-picture"]').first());
  const summary = await boxOf(page.locator('[data-part="school-label-summary"]'));
  expect(summary.y).toBeGreaterThan(picture.y + picture.height);
  expect(facts.y).toBeGreaterThan(summary.y + summary.height);
});

for (const slug of ['cartela-avulsa-mista', 'kit-basico']) {
  test(`the page of ${slug} names its amounts like the choices`, async ({ page }) => {
    await page.goto(`/etiquetas/${slug}`);
    const facts = page.locator('[data-part="school-label-facts"]');
    await expect(facts.getByText('Conteúdo', { exact: true })).toBeVisible();
    await expect(facts.getByRole('button', { name: copy.text.labelSizesLink })).toBeVisible();
  });
}

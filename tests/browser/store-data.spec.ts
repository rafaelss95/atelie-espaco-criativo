import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { contrastRatio, styleOf } from '#tests/browser/helpers/colors';

const TEXT_CONTRAST_RATIO = 4.5;

test('the local server answers with the records of the migrations', async ({ request }) => {
  const records = [
    { list: 'categories', path: '/api/categories', record: { id: 'batizado', label: 'Batizado' } },
    {
      list: 'feedbacks',
      path: '/api/feedbacks',
      record: { city: 'Itabaiana', name: 'Caio', rating: 5 },
    },
    { list: 'promotions', path: '/api/promotions', record: { id: 'site-wide-5', value: 5 } },
    {
      list: 'regions',
      path: '/api/shipping-regions',
      record: { id: 'SAO_PAULO', label: 'São Paulo' },
    },
  ];
  for (const { list, path, record } of records) {
    const response = await request.get(path);
    expect(response.ok(), path).toBe(true);
    await expect(response.json(), path).resolves.toMatchObject({
      [list]: expect.arrayContaining([expect.objectContaining(record)]),
    });
  }
});

test('the catalog explains a store API that does not answer', async ({ page }) => {
  await page.route('**/api/**', (route) => route.fulfill({ body: 'error', status: 500 }));
  await page.goto('/catalogo');
  await expect(page.getByText(copy.text.catalogUnavailableMessage)).toBeVisible();
  await expect(page.getByRole('tablist')).toHaveCount(0);
});

test('the home page leaves out the feedback section without feedback', async ({ page }) => {
  await page.route('**/api/feedbacks', (route) => route.fulfill({ json: { feedbacks: [] } }));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: copy.text.processIntro })).toBeVisible();
  await expect(page.getByRole('heading', { name: copy.text.feedbacksSectionHeading })).toHaveCount(
    0,
  );
});

test('a coupon that is not valid explains itself in a readable color', async ({ page }) => {
  await page.goto('/produtos/cofrinho');
  const main = page.getByRole('main');
  await main.getByLabel(copy.text.couponLabel).fill('nada');
  await main.getByRole('button', { name: copy.text.applyCouponButton }).click();
  const message = main.getByText(copy.text.invalidCouponMessage);
  await expect(message).toBeVisible();
  const background = await styleOf(page.locator('body'), 'background-color');
  expect(contrastRatio(await styleOf(message, 'color'), background)).toBeGreaterThanOrEqual(
    TEXT_CONTRAST_RATIO,
  );
});

import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { boxOf, centerOf } from '#tests/browser/helpers/boxes';
import { cartOpener } from '#tests/browser/helpers/cart';

const CENTER_TOLERANCE_IN_PIXELS = 2;

test('the missing page centers its content and keeps the header and the footer', async ({
  page,
}) => {
  await page.goto('/404.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(copy.text.notFoundHeading);
  await expect(page.getByText('404', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('contentinfo')).toBeAttached();
  await expect(page.getByRole('navigation', { name: copy.text.shortcutsHeading })).toBeAttached();
  await expect(cartOpener(page)).toBeVisible();
  const main = page.getByRole('main');
  await expect(main.getByRole('link', { name: copy.text.goToHomeLink })).toHaveCSS(
    'border-top-width',
    '2px',
  );
  const catalog = main.getByRole('link', { name: copy.text.viewCatalogLink });
  await expect(catalog).toHaveCSS('background-image', /linear-gradient/u);
  const picture = main.getByRole('img', { name: copy.text.notFoundIllustrationAlt });
  await expect
    .poll(async () => {
      const top = await boxOf(picture);
      const last = await boxOf(catalog);
      const content = { ...top, height: last.y + last.height - top.y };
      return Math.abs(centerOf(content).top - centerOf(await boxOf(main)).top);
    })
    .toBeLessThanOrEqual(CENTER_TOLERANCE_IN_PIXELS);
});

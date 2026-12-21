import type { Locator } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { copy } from '#source/copy';
import { styleOf } from '#tests/browser/helpers/colors';
import { LUXURY_KIT_PATH, productRecord } from '#tests/browser/helpers/products';

const PERSON_AGE = '5 anos';
const PERSON_NAME = 'Helena';
const images = [
  { alt: 'First image', src: '/assets/products/01-girls-luxury-kit.svg' },
  { alt: 'Second image', src: '/assets/products/02-girls-bags.svg' },
  { alt: 'Third image', src: '/assets/products/15-small-boxes.svg' },
];
const paintedParts = [
  { part: 'product-art-age', property: 'fill' },
  { part: 'product-art-card', property: 'fill' },
  { part: 'product-art-card', property: 'stroke' },
  { part: 'product-art-name', property: 'fill' },
  { part: 'product-art-quantity', property: 'fill' },
];

test('the arrows go around the pictures and keep the personalization', async ({ page }) => {
  await page.route('**/api/products/kit-festa-luxo-meninas', (route) =>
    route.fulfill({ json: { product: productRecord({ images }) } }),
  );
  await page.goto(LUXURY_KIT_PATH);
  const preview = page.getByRole('group', { name: copy.text.kitPreviewLabel });
  await expect(preview).toHaveAttribute('data-images', /Third image/u);
  await page.getByRole('radio', { name: '50 peças' }).press('Space');
  await page.getByLabel(copy.text.nameLabel).fill(PERSON_NAME);
  await page.getByLabel(copy.text.ageLabel).fill(PERSON_AGE);
  const liveArt = preview.locator('[data-part="product-art-live"]');
  await expectPersonalization(liveArt);
  const paint = await paintOf(liveArt);
  const place = await liveArt
    .locator('[data-part="product-art-label"]')
    .getAttribute('data-art-transform');
  const picture = preview.locator('[data-part="active-product-image"]');
  const galleryArt = preview.locator('[data-part="product-gallery-art"]');
  const next = preview.getByRole('button', { name: copy.text.nextProductImageLabel });
  const previous = preview.getByRole('button', { name: copy.text.previousProductImageLabel });
  await expect(galleryArt).toBeHidden();
  await next.click();
  await expect(picture).toHaveAttribute('src', /02-girls-bags\.svg/u);
  await expectPersonalization(galleryArt);
  await expect.poll(() => paintOf(galleryArt)).toEqual(paint);
  await expect(galleryArt.locator('[data-part="product-art-label"]')).toHaveAttribute(
    'transform',
    place ?? '',
  );
  await next.click();
  await expect(picture).toHaveAttribute('alt', 'Third image');
  await expectPersonalization(galleryArt);
  await previous.click();
  await expect(picture).toHaveAttribute('alt', 'Second image');
  await previous.click();
  await expect(picture).toHaveAttribute('alt', 'First image');
  await previous.click();
  await expect(picture).toHaveAttribute('alt', 'Third image');
  await expectPersonalization(galleryArt);
});

async function expectPersonalization(art: Locator): Promise<void> {
  await expect(art).toBeVisible();
  await expect(art.locator('[data-part="product-art-age"]')).toHaveText(PERSON_AGE);
  await expect(art.locator('[data-part="product-art-name"]')).toHaveText(PERSON_NAME);
  await expect(art.locator('[data-part="product-art-quantity"]')).toHaveText('50');
}

function paintOf(art: Locator): Promise<string[]> {
  return Promise.all(
    paintedParts.map(({ part, property }) =>
      styleOf(art.locator(`[data-part="${part}"]`), property),
    ),
  );
}

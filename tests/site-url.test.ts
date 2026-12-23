import { expect, test } from 'vitest';
import { shop } from '#source/shop.ts';
import { SHARE_IMAGE_URL, siteUrl } from '#source/site-url.ts';

test('builds every address of the site from the official one', () => {
  expect(siteUrl('/etiquetas/kit-basico')).toBe(`${shop.website}/etiquetas/kit-basico`);
  expect(SHARE_IMAGE_URL.startsWith(shop.website)).toBe(true);
});

import { expect, test } from 'vitest';
import { shopMapHref } from '#source/map-href';
import { addressText } from '#source/shop';

test('the map searches for the address that the visitor reads', () => {
  const url = new URL(shopMapHref());
  expect(`${url.origin}${url.pathname}`).toBe('https://www.google.com/maps/search/');
  expect(url.searchParams.get('api')).toBe('1');
  expect(url.searchParams.get('query')).toBe(addressText());
});

import { expect, test } from 'vitest';
import { INSTAGRAM_URL, shop } from '#source/shop';
import { shopJsonLinkedData } from '#source/shop-json-linked-data';

test('emits shop linked data without ratings', () => {
  const jsonLinkedData = shopJsonLinkedData();
  const raw = JSON.stringify(jsonLinkedData);
  expect(jsonLinkedData['@type']).toBe('Store');
  expect(jsonLinkedData.address).toMatchObject({ addressCountry: 'BR', postalCode: '49025-620' });
  expect(jsonLinkedData.openingHoursSpecification).toMatchObject([
    { closes: '18:30', opens: '09:00' },
  ]);
  expect(jsonLinkedData.name).toBe(shop.name);
  expect(jsonLinkedData.sameAs).toStrictEqual([INSTAGRAM_URL]);
  expect(raw).not.toContain('review');
  expect(raw).not.toContain('aggregateRating');
  expect(jsonLinkedData).not.toHaveProperty('url');
});

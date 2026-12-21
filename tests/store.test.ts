import { expect, test } from 'vitest';
import { store, storeJsonLd, whatsappSiteOrderHref, whatsappMeHref } from '#source/store.ts';

test('builds WhatsApp links from the store number', () => {
  expect(whatsappMeHref()).toBe(`https://wa.me/${store.whatsapp.number}`);
  expect(whatsappSiteOrderHref()).toContain(`https://wa.me/${store.whatsapp.number}?text=`);
});

test('emits Store JSON-LD without ratings', () => {
  const jsonLd = storeJsonLd();
  const raw = JSON.stringify(jsonLd);
  expect(jsonLd['@type']).toBe('Store');
  expect(jsonLd.name).toBe(store.name);
  expect(jsonLd.sameAs).toEqual([store.instagram.url, store.shopee.url]);
  expect(raw).not.toContain('review');
  expect(raw).not.toContain('aggregateRating');
  expect(jsonLd).not.toHaveProperty('url');
});

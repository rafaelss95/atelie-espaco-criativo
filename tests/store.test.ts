import { expect, test } from 'vitest';
import {
  instagramUrl,
  pickupSentence,
  shareImageUrl,
  SITE_ADDRESS,
  siteUrl,
  store,
  storeJsonLd,
  whatsappSiteOrderHref,
  whatsappSiteQuestionHref,
  whatsappMeHref,
} from '#source/store.ts';

test('builds WhatsApp links from the store number', () => {
  expect(whatsappMeHref()).toBe(`https://wa.me/${store.whatsapp.number}`);
  expect(whatsappSiteOrderHref()).toContain(`https://wa.me/${store.whatsapp.number}?text=`);
  expect(decodeURIComponent(whatsappSiteQuestionHref())).toContain('tenho uma dúvida');
});

test('leaves out the text of a WhatsApp link without a message', () => {
  expect(whatsappMeHref('')).toBe(whatsappMeHref());
});

test('emits Store JSON-LD without ratings', () => {
  const jsonLd = storeJsonLd();
  const raw = JSON.stringify(jsonLd);
  expect(jsonLd['@type']).toBe('Store');
  expect(jsonLd.name).toBe(store.name);
  expect(jsonLd.sameAs).toEqual([instagramUrl]);
  expect(raw).not.toContain('review');
  expect(raw).not.toContain('aggregateRating');
  expect(jsonLd).not.toHaveProperty('url');
});

test('tells where and when a pickup happens', () => {
  const sentence = pickupSentence();
  expect(sentence).toContain(store.address.condominium);
  expect(sentence).toContain('das 9h às 18h30');
  expect(sentence).toContain('hora marcada');
});

test('builds every address of the site from the official one', () => {
  expect(siteUrl('/etiquetas/kit-basico')).toBe(`${SITE_ADDRESS}/etiquetas/kit-basico`);
  expect(shareImageUrl.startsWith(SITE_ADDRESS)).toBe(true);
});

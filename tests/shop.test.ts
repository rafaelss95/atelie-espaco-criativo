import { expect, test } from 'vitest';
import {
  instagramUrl,
  pickupSentence,
  shareImageUrl,
  SITE_ADDRESS,
  siteUrl,
  shop,
  shopJsonLd,
  whatsappSiteOrderHref,
  whatsappSiteQuestionHref,
  whatsappMeHref,
} from '#source/shop.ts';

test('builds WhatsApp links from the shop number', () => {
  expect(whatsappMeHref()).toBe(`https://wa.me/${shop.whatsapp}`);
  expect(whatsappSiteOrderHref()).toContain(`https://wa.me/${shop.whatsapp}?text=`);
  expect(decodeURIComponent(whatsappSiteQuestionHref())).toContain('tenho uma dúvida');
});

test('leaves out the text of a WhatsApp link without a message', () => {
  expect(whatsappMeHref('')).toBe(whatsappMeHref());
});

test('emits Shop JSON-LD without ratings', () => {
  const jsonLd = shopJsonLd();
  const raw = JSON.stringify(jsonLd);
  expect(jsonLd['@type']).toBe('Store');
  expect(jsonLd.address).toMatchObject({ addressCountry: 'BR', postalCode: '49025-620' });
  expect(jsonLd.openingHoursSpecification).toMatchObject([{ closes: '18:30', opens: '09:00' }]);
  expect(jsonLd.name).toBe(shop.name);
  expect(jsonLd.sameAs).toEqual([instagramUrl]);
  expect(raw).not.toContain('review');
  expect(raw).not.toContain('aggregateRating');
  expect(jsonLd).not.toHaveProperty('url');
});

test('tells where and when a pickup happens', () => {
  const sentence = pickupSentence();
  expect(sentence).toContain(shop.address.condominium);
  expect(sentence).toContain('das 9h às 18h30');
  expect(sentence).toContain('hora marcada');
});

test('builds every address of the site from the official one', () => {
  expect(siteUrl('/etiquetas/kit-basico')).toBe(`${SITE_ADDRESS}/etiquetas/kit-basico`);
  expect(shareImageUrl.startsWith(SITE_ADDRESS)).toBe(true);
});

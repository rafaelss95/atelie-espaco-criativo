import { expect, test } from 'vitest';
import {
  INSTAGRAM_URL,
  ownerAgeInYears,
  pickupSentence,
  SHARE_IMAGE_URL,
  SITE_ADDRESS,
  siteUrl,
  shop,
  shopJsonLinkedData,
  whatsappSiteOrderHref,
  whatsappSiteQuestionHref,
  whatsappMeHref,
} from '#source/shop.ts';

const AGE_BEFORE_BIRTHDAY = 25;

test('builds WhatsApp links from the shop number', () => {
  expect(whatsappMeHref()).toBe(`https://wa.me/${shop.whatsapp}`);
  expect(whatsappSiteOrderHref()).toContain(`https://wa.me/${shop.whatsapp}?text=`);
  expect(messageOf(whatsappSiteQuestionHref())).toContain('tenho uma dúvida');
});

test('keeps every sign of the message in a WhatsApp link', () => {
  const message = 'Olá! Tema: João & Zoé + capivara (5 un.)\nR$ 34,90 = 100%';
  const href = whatsappMeHref(message);
  expect(href).not.toContain('+');
  expect(messageOf(href)).toBe(message);
});

test('leaves out the text of a WhatsApp link without a message', () => {
  expect(whatsappMeHref('')).toBe(whatsappMeHref());
});

test('emits shop linked data without ratings', () => {
  const jsonLinkedData = shopJsonLinkedData();
  const raw = JSON.stringify(jsonLinkedData);
  expect(jsonLinkedData['@type']).toBe('Store');
  expect(jsonLinkedData.address).toMatchObject({ addressCountry: 'BR', postalCode: '49025-620' });
  expect(jsonLinkedData.openingHoursSpecification).toMatchObject([
    { closes: '18:30', opens: '09:00' },
  ]);
  expect(jsonLinkedData.name).toBe(shop.name);
  expect(jsonLinkedData.sameAs).toEqual([INSTAGRAM_URL]);
  expect(raw).not.toContain('review');
  expect(raw).not.toContain('aggregateRating');
  expect(jsonLinkedData).not.toHaveProperty('url');
});

test('tells where and when a pickup happens', () => {
  const sentence = pickupSentence();
  expect(sentence).toContain(shop.address.condominium);
  expect(sentence).toContain('das 9h às 18h30');
  expect(sentence).toContain('hora marcada');
});

test('builds every address of the site from the official one', () => {
  expect(siteUrl('/etiquetas/kit-basico')).toBe(`${SITE_ADDRESS}/etiquetas/kit-basico`);
  expect(SHARE_IMAGE_URL.startsWith(SITE_ADDRESS)).toBe(true);
});

test('the age changes at midnight of the birthday in the time zone of the shop', () => {
  expect(ownerAgeInYears(new Date('2026-12-23T12:00:00-03:00'))).toBe(AGE_BEFORE_BIRTHDAY);
  expect(ownerAgeInYears(new Date('2027-02-03T23:59:59-03:00'))).toBe(AGE_BEFORE_BIRTHDAY);
  expect(ownerAgeInYears(new Date('2027-02-04T00:00:00-03:00'))).toBe(AGE_BEFORE_BIRTHDAY + 1);
  expect(ownerAgeInYears(new Date('2027-12-31T23:59:59-03:00'))).toBe(AGE_BEFORE_BIRTHDAY + 1);
});

function messageOf(href: string): string | null {
  return new URL(href).searchParams.get('text');
}

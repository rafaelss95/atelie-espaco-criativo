import { expect, test } from 'vitest';
import { shop } from '#source/shop.ts';
import {
  whatsappMeHref,
  whatsappSiteOrderHref,
  whatsappSiteQuestionHref,
} from '#source/whatsapp-href.ts';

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

function messageOf(href: string): string | null {
  return new URL(href).searchParams.get('text');
}

import { expect, test } from 'vitest';
import { WhatsappReason } from '#source/copy';
import { shop } from '#source/shop';
import { whatsappInstagramHref, whatsappMeHref, whatsappSiteHref } from '#source/whatsapp-href';

test('builds WhatsApp links from the shop number', () => {
  expect(whatsappSiteHref()).toContain(`https://wa.me/${shop.whatsapp}?text=`);
});

test('a WhatsApp link of the site asks for an order until it gets another reason', () => {
  expect(messageOf(whatsappSiteHref())).toBe(
    'Olá, Ateliê Espaço Criativo! Vim pelo site e quero fazer um pedido.',
  );
});

test('a WhatsApp link of the site can bring a question', () => {
  expect(messageOf(whatsappSiteHref(WhatsappReason.QUESTION))).toBe(
    'Olá, Ateliê Espaço Criativo! Vim pelo site e tenho uma dúvida.',
  );
});

test('the WhatsApp link of the Instagram profile asks for a quote', () => {
  expect(messageOf(whatsappInstagramHref())).toBe(
    'Olá, Ateliê Espaço Criativo! Vim pelo Instagram e quero fazer um orçamento.',
  );
});

test('keeps every sign of the message in a WhatsApp link', () => {
  const message = 'Olá! Tema: João & Zoé + capivara (5 un.)\nR$ 34,90 = 100%';
  const href = whatsappMeHref(message);
  expect(href).not.toContain('+');
  expect(messageOf(href)).toBe(message);
});

function messageOf(href: string): string | null {
  return new URL(href).searchParams.get('text');
}

import { shop } from '#source/shop.ts';

export function whatsappMeHref(text = ''): string {
  const url = new URL(shop.whatsapp, 'https://wa.me');
  if (text.length > 0) {
    url.searchParams.set('text', text);
  }
  return url.href.replaceAll('+', '%20');
}

export function whatsappSiteOrderHref(): string {
  return whatsappMeHref('Olá, Ateliê Espaço Criativo! Vim pelo site e quero fazer um pedido.');
}

export function whatsappSiteQuestionHref(): string {
  return whatsappMeHref('Olá, Ateliê Espaço Criativo! Vim pelo site e tenho uma dúvida.');
}

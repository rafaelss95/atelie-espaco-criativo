import { shop } from '#source/shop';

export function whatsappMeHref(text: string): string {
  const url = new URL(shop.whatsapp, 'https://wa.me');
  url.searchParams.set('text', text);
  return url.href.replaceAll('+', '%20');
}

export function whatsappSiteOrderHref(): string {
  return whatsappMeHref('Olá, Ateliê Espaço Criativo! Vim pelo site e quero fazer um pedido.');
}

export function whatsappSitePrivacyHref(): string {
  return whatsappMeHref(
    'Olá, Ateliê Espaço Criativo! Vim pelo site e quero falar sobre a privacidade dos meus dados.',
  );
}

export function whatsappSiteQuestionHref(): string {
  return whatsappMeHref('Olá, Ateliê Espaço Criativo! Vim pelo site e tenho uma dúvida.');
}

import { whatsappMessage, WhatsappOrigin, WhatsappReason } from '#source/copy';
import { shop } from '#source/shop';

export function whatsappInstagramHref(): string {
  return whatsappMeHref(whatsappMessage(WhatsappReason.QUOTE, WhatsappOrigin.INSTAGRAM));
}

export function whatsappMeHref(text: string): string {
  const url = new URL(shop.whatsapp, 'https://wa.me');
  url.searchParams.set('text', text);
  return url.href.replaceAll('+', '%20');
}

export function whatsappSiteHref(reason = WhatsappReason.ORDER): string {
  return whatsappMeHref(whatsappMessage(reason));
}

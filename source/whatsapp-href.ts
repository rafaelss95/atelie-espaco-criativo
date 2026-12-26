import { WhatsappReason, whatsappSiteMessage } from '#source/copy';
import { shop } from '#source/shop';

export function whatsappMeHref(text: string): string {
  const url = new URL(shop.whatsapp, 'https://wa.me');
  url.searchParams.set('text', text);
  return url.href.replaceAll('+', '%20');
}

export function whatsappSiteHref(reason = WhatsappReason.ORDER): string {
  return whatsappMeHref(whatsappSiteMessage(reason));
}

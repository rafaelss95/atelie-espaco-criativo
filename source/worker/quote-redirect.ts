import { HttpStatusCode } from '#source/http-status-code';
import { whatsappInstagramHref } from '#source/whatsapp-href';

export const QUOTE_PATH = '/orcamento';

export function quoteOnWhatsapp(): Promise<Response> {
  return Promise.resolve(
    Response.redirect(whatsappInstagramHref(), HttpStatusCode.TEMPORARY_REDIRECT),
  );
}

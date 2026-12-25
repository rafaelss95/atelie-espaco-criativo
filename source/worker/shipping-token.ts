import { HttpStatusCode } from '#source/http-status-code';

export class ShippingTokenStore {
  readonly fetch = (): Response => new Response(null, { status: HttpStatusCode.NOT_FOUND });
}

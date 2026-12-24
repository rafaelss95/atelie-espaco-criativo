import { HttpStatusCode } from '#source/http-status-code';

export class ShippingTokenStore {
  public readonly fetch = (): Response => new Response(null, { status: HttpStatusCode.NOT_FOUND });
}

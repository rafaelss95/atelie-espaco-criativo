import type { DatabaseRow, WorkerEnvironment } from '#worker/shared.ts';
import { isPayload } from '#source/api-payload.ts';
import { normalizedCouponCode } from '#source/coupon.ts';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { jsonResponse, postedPayload } from '#worker/shared.ts';

export const COUPON_LOOKUP_PATH = '/api/coupons';
const MAXIMUM_COUPON_CODE_LENGTH = 64;

export async function lookupCoupon(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  const payload = await postedPayload(request, isCouponLookupRequest, 'invalid_coupon_request');
  if (payload instanceof Response) {
    return payload;
  }
  const coupon = await couponByCode(normalizedCouponCode(payload.code), environment);
  return jsonResponse({ coupon }, HttpStatusCode.OK);
}

async function couponByCode(
  code: string,
  environment: WorkerEnvironment,
): Promise<DatabaseRow | null> {
  if (environment.COUPON_DATABASE == null) {
    return null;
  }
  const coupon = await environment.COUPON_DATABASE.prepare(
    'SELECT code, discount_percentage AS discountPercentage FROM coupons WHERE code = ? AND is_active = 1',
  )
    .bind(code)
    .first();
  return coupon;
}

function isCouponLookupRequest(value: unknown): value is CouponLookupRequest {
  return (
    isPayload(value) &&
    typeof value.code === 'string' &&
    value.code.length > 0 &&
    value.code.length <= MAXIMUM_COUPON_CODE_LENGTH
  );
}

type CouponLookupRequest = { code: string };

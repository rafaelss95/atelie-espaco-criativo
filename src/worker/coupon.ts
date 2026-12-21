import type { DatabaseRow, WorkerEnvironment } from '#worker/shared.ts';
import { isPayload } from '#source/api-payload.ts';
import { normalizedCouponCode } from '#source/coupon.ts';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { jsonResponse } from '#worker/shared.ts';

export const COUPON_LOOKUP_PATH = '/api/coupons';

const MAXIMUM_COUPON_CODE_LENGTH = 64;

export async function lookupCoupon(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'method_not_allowed' }, HttpStatusCode.WRONG_METHOD);
  }
  let payload: unknown = null;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: 'invalid_json' }, HttpStatusCode.BAD_REQUEST);
  }
  if (!isCouponLookupRequest(payload)) {
    return jsonResponse({ error: 'invalid_coupon_request' }, HttpStatusCode.BAD_REQUEST);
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

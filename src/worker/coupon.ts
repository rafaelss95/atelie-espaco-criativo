import type { CouponRecord } from '#source/coupon.ts';
import type { WorkerEnvironment } from '#worker/shared.ts';
import { normalizedCouponCode } from '#source/coupon.ts';
import { HttpStatusCode } from '#source/http-status-code.ts';
import { jsonResponse } from '#worker/shared.ts';

type CouponLookupRequest = { code: string };

const MINIMUM_COUPON_CODE_LENGTH = 0;
export const COUPON_LOOKUP_PATH = '/api/coupons';
export const MAXIMUM_COUPON_CODE_LENGTH = 64;

export function isCouponLookupRequest(value: unknown): value is CouponLookupRequest {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const request = value as Partial<CouponLookupRequest>;
  return (
    typeof request.code === 'string' &&
    request.code.length > MINIMUM_COUPON_CODE_LENGTH &&
    request.code.length <= MAXIMUM_COUPON_CODE_LENGTH
  );
}

export async function couponByCode(
  code: string,
  environment: WorkerEnvironment,
): Promise<CouponRecord | null> {
  if (environment.COUPON_DATABASE) {
    const databaseCoupon = await environment.COUPON_DATABASE.prepare(
      'SELECT code, discount_percentage AS discountPercentage FROM coupons WHERE code = ? AND is_active = 1',
    )
      .bind(code)
      .first<CouponRecord>();
    return databaseCoupon;
  }
  return null;
}

export async function lookupCoupon(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'method_not_allowed' }, HttpStatusCode.METHOD_NOT_ALLOWED);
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
  const normalizedCode = normalizedCouponCode(payload.code);
  const coupon = await couponByCode(normalizedCode, environment);
  return jsonResponse({ coupon }, HttpStatusCode.OK);
}

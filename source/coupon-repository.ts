import type { CouponRecord } from '#source/coupon.ts';
import { normalizedCouponCode } from '#source/coupon.ts';

type CouponPayload = { code?: unknown; discountPercentage?: unknown };

type CouponLookupResponse = { coupon?: CouponPayload | null };

const MINIMUM_COUPON_DISCOUNT_PERCENTAGE = 0;
const MAXIMUM_COUPON_DISCOUNT_PERCENTAGE = 100;

function couponRecordFromPayload(payload: unknown): CouponRecord | null {
  if (typeof payload !== 'object' || payload === null || !('coupon' in payload)) {
    return null;
  }
  const response = payload as CouponLookupResponse;
  const coupon = response.coupon;
  if (coupon == null) {
    return null;
  }
  if (
    typeof coupon.code !== 'string' ||
    typeof coupon.discountPercentage !== 'number' ||
    coupon.discountPercentage <= MINIMUM_COUPON_DISCOUNT_PERCENTAGE ||
    coupon.discountPercentage > MAXIMUM_COUPON_DISCOUNT_PERCENTAGE
  ) {
    return null;
  }
  return { code: coupon.code, discountPercentage: coupon.discountPercentage };
}

export async function getCoupon(code: string): Promise<CouponRecord | null> {
  const normalizedCode = normalizedCouponCode(code);
  if (normalizedCode.length === 0) {
    return null;
  }
  try {
    const response = await fetch('/api/coupons', {
      body: JSON.stringify({ code: normalizedCode }),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    });
    if (!response.ok) {
      return null;
    }
    return couponRecordFromPayload(await response.json());
  } catch {
    return null;
  }
}

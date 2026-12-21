import type { CouponRecord } from '#source/coupon.ts';
import { isPayload } from '#source/api-payload.ts';
import { normalizedCouponCode } from '#source/coupon.ts';

const MINIMUM_COUPON_DISCOUNT_PERCENTAGE = 0;
const MAXIMUM_COUPON_DISCOUNT_PERCENTAGE = 100;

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

function couponRecordFromPayload(payload: unknown): CouponRecord | null {
  const coupon = isPayload(payload) ? payload.coupon : null;
  if (!isPayload(coupon)) {
    return null;
  }
  const { code, discountPercentage } = coupon;
  if (typeof code !== 'string' || typeof discountPercentage !== 'number') {
    return null;
  }
  const isPossibleDiscount =
    discountPercentage > MINIMUM_COUPON_DISCOUNT_PERCENTAGE &&
    discountPercentage <= MAXIMUM_COUPON_DISCOUNT_PERCENTAGE;
  return isPossibleDiscount ? { code, discountPercentage } : null;
}

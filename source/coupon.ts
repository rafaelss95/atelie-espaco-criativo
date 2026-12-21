const COUPON_CODE_LENGTH = 24;

export function normalizedCouponCode(text: string): string {
  return text
    .toUpperCase()
    .replaceAll(/[^A-Z0-9]/gu, '')
    .slice(0, COUPON_CODE_LENGTH);
}

export type CouponRecord = { code: string; discountPercentage: number };

import { POSTAL_CODE_DIGIT_COUNT } from '#shop/shop-constants.ts';
import {
  cartMessageCoupon,
  cartMessageEventDate,
  cartMessageGender,
  cartMessageItem,
  cartMessageProductQuantity,
  cartSummaryAge,
  cartSummaryName,
  cartSummaryPieceCount,
  cartSummaryPostalCode,
  copy,
} from '#source/copy.ts';

type CartItem = {
  eventDate?: string;
  gender?: string;
  name: string;
  notes?: string;
  personAge?: string;
  personName?: string;
  quantity?: number;
  units?: string;
};

type ShopCartMessagesDependencies = {
  cart: CartItem[];
  couponActive: () => boolean;
  formatEventDate: (value: string) => string;
  getAppliedCoupon: () => string;
  mixBreakdownLine: (item: CartItem) => string | null;
  readSavedCoupon: () => string;
  readSavedPostalCode: () => string;
};

export function createShopCartMessages(dependencies: ShopCartMessagesDependencies) {
  const {
    cart,
    couponActive,
    getAppliedCoupon,
    formatEventDate,
    mixBreakdownLine,
    readSavedCoupon,
    readSavedPostalCode,
  } = dependencies;
  function cartMessage() {
    const lines = [copy.text.cartCheckoutWhatsAppGreeting];
    cart.forEach((item, index) => {
      lines.push('');
      lines.push(cartMessageItem(index + 1, item.name));
      if (item.personName) {
        lines.push(cartSummaryName(item.personName));
      }
      if (item.personAge) {
        lines.push(cartSummaryAge(item.personAge));
      }
      if (item.units) {
        lines.push(cartSummaryPieceCount(item.units));
      }
      const breakdown = mixBreakdownLine(item);
      if (breakdown) {
        lines.push(breakdown);
      }
      if (item.gender) {
        lines.push(cartMessageGender(item.gender));
      }
      if (item.eventDate) {
        lines.push(cartMessageEventDate(formatEventDate(item.eventDate)));
      }
      if (item.notes) {
        lines.push(copy.text.cartMessageWithObservations);
      }
      lines.push(cartMessageProductQuantity(item.quantity));
    });
    const couponCode = couponActive() ? getAppliedCoupon() : readSavedCoupon();
    if (couponCode) {
      lines.push('');
      lines.push(cartMessageCoupon(couponCode));
    }
    const postalCode = readSavedPostalCode();
    if (postalCode.replace(/\D/g, '').length === POSTAL_CODE_DIGIT_COUNT) {
      lines.push(cartSummaryPostalCode(postalCode));
    }
    return lines.join('\n');
  }
  return { cartMessage };
}

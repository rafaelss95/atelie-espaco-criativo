import { POSTAL_CODE_DIGIT_COUNT } from "#shop/shop-constants.ts";
import { copy, formatCopyText } from "#source/copy.ts";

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
      lines.push("");
      lines.push(
        formatCopyText(copy.text.cartMessageItemTemplate, {
          index: index + 1,
          name: item.name,
        }),
      );
      if (item.personName) {
        lines.push(
          formatCopyText(copy.text.cartSummaryNameTemplate, {
            value: item.personName,
          }),
        );
      }
      if (item.personAge) {
        lines.push(
          formatCopyText(copy.text.cartSummaryAgeTemplate, {
            value: item.personAge,
          }),
        );
      }
      if (item.units) {
        lines.push(
          formatCopyText(copy.text.cartSummaryPieceCountTemplate, {
            value: item.units,
          }),
        );
      }
      const breakdown = mixBreakdownLine(item);
      if (breakdown) {
        lines.push(breakdown);
      }
      if (item.gender) {
        lines.push(
          formatCopyText(copy.text.cartMessageGenderTemplate, {
            value: item.gender,
          }),
        );
      }
      if (item.eventDate) {
        lines.push(
          formatCopyText(copy.text.cartMessageEventDateTemplate, {
            value: formatEventDate(item.eventDate),
          }),
        );
      }
      if (item.notes) {
        lines.push(copy.text.cartMessageWithObservations);
      }
      lines.push(
        formatCopyText(copy.text.cartMessageProductQuantityTemplate, {
          value: item.quantity,
        }),
      );
    });
    const couponCode = couponActive() ? getAppliedCoupon() : readSavedCoupon();
    if (couponCode) {
      lines.push("");
      lines.push(
        formatCopyText(copy.text.cartMessageCouponTemplate, {
          code: couponCode,
        }),
      );
    }
    const postalCode = readSavedPostalCode();
    if (postalCode.replace(/\D/g, "").length === POSTAL_CODE_DIGIT_COUNT) {
      lines.push(
        formatCopyText(copy.text.cartSummaryPostalCodeTemplate, {
          value: postalCode,
        }),
      );
    }
    return lines.join("\n");
  }
  return { cartMessage };
}

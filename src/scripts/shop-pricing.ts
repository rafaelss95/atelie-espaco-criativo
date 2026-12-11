import type { ProductPieceMix } from "#source/product-repository.ts";
import type { PromotionRule } from "#source/promotions.ts";
import {
  BULK_PACK_QUANTITY,
  CENTS_PER_REAL,
  CENT_DIGIT_COUNT,
  LARGE_PACK_QUANTITY,
  MEDIUM_PACK_QUANTITY,
  PERCENTAGE_BASE,
  SMALL_PACK_QUANTITY,
} from "#shop/shop-constants.ts";
import { copy, formatCopyText } from "#source/copy.ts";
import { easyAssemblyDivision, formatMixDivision } from "#source/kit-piece-mix.ts";
import { parsePiecePriceAttribute } from "#source/product-pricing.ts";
import { resolveProductPrice } from "#source/promotions.ts";

type ShopPricingDependencies = {
  appliedCoupon: () => string;
  appliedCouponDiscountPercentage: () => number;
  currentCatalogCategoryByProductId: Record<string, string>;
  currentPiecePriceByProductId: Record<string, number>;
  currentProductIdByRouteSlug: Map<string, string>;
  currentProductPieceMixById: Map<string, ProductPieceMix>;
  currentPromotionRules: () => readonly PromotionRule[];
  packOf: (item: CartItem) => number;
};

type CartItem = {
  page?: string;
  price?: string;
  productId?: string;
  quantity?: number;
  units?: string;
};

export function createShopPricing(dependencies: ShopPricingDependencies) {
  const {
    appliedCoupon,
    appliedCouponDiscountPercentage,
    currentCatalogCategoryByProductId,
    currentPiecePriceByProductId,
    currentProductIdByRouteSlug,
    currentProductPieceMixById,
    currentPromotionRules,
    packOf,
  } = dependencies;
  function formatEventDate(value) {
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(value || "")) {
      return value;
    }
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
    return match ? `${match[3]}/${match[2]}/${match[1]}` : value || "";
  }
  function parseReais(text) {
    const raw = String(text || "")
      .replace(/[^\d,.-]/g, "")
      .replace(/\./g, "")
      .replace(",", ".");
    const value = Number(raw);
    return Number.isFinite(value) ? value : 0;
  }
  function formatReais(value) {
    const cents = Math.round(value * CENTS_PER_REAL);
    const whole = Math.floor(Math.abs(cents) / CENTS_PER_REAL);
    const frac = Math.abs(cents) % CENTS_PER_REAL;
    return formatCopyText(copy.text.currencyAmountTemplate, {
      amount: `${whole},${String(frac).padStart(CENT_DIGIT_COUNT, "0")}`,
    });
  }
  function productIdFromCartItem(item) {
    if (typeof item.productId === "string" && item.productId.length > 0) {
      return item.productId;
    }
    const href = item.page || "";
    const slugMatch = href.match(/\/produtos\/([^./]+)/u);
    if (!slugMatch) {
      return null;
    }
    return currentProductIdByRouteSlug.get(slugMatch[1]) || null;
  }
  function resolvedUnitForCartItem(item, at = new Date()) {
    if (!item.price || item.price === copy.text.madeToOrder) {
      return null;
    }
    const productId = productIdFromCartItem(item);
    if (!productId) {
      const parsed = parseReais(item.price);
      return { base: parsed, final: parsed, rule: null };
    }
    const baseFromCatalog = currentPiecePriceByProductId[productId];
    const base = baseFromCatalog ?? parseReais(item.price);
    const resolved = resolveProductPrice(
      {
        basePriceInReais: base,
        categoryId: currentCatalogCategoryByProductId[productId],
        productId,
      },
      currentPromotionRules,
      at,
    );
    return {
      base: resolved.basePriceInReais,
      final: resolved.finalPriceInReais,
      rule: resolved.appliedRule,
    };
  }
  function lineReais(item) {
    if (!item.price || item.price === copy.text.madeToOrder) {
      return 0;
    }
    const priced = resolvedUnitForCartItem(item);
    const unit = priced ? priced.final : parseReais(item.price);
    const pieces = packOf(item);
    return unit * pieces * (item.quantity || 1);
  }
  function pieceWord(pieces) {
    return pieces === 1 ? copy.text.pieceSingularSuffix : copy.text.piecePluralSuffix;
  }
  function selectedCatalogPieces(form) {
    const value = Number(form?.querySelector("[name=person-units]:checked")?.value);
    const packs = [
      SMALL_PACK_QUANTITY,
      MEDIUM_PACK_QUANTITY,
      LARGE_PACK_QUANTITY,
      BULK_PACK_QUANTITY,
    ];
    return packs.includes(value) ? value : SMALL_PACK_QUANTITY;
  }
  function piecePriceFromOffer(offer) {
    return parsePiecePriceAttribute(offer?.getAttribute("data-piece-price"));
  }
  function basePiecePriceFromOffer(offer) {
    const base = parsePiecePriceAttribute(offer?.getAttribute("data-base-piece-price"));
    return base ?? piecePriceFromOffer(offer);
  }
  function syncProductPiecePrices() {
    document.querySelectorAll(".price-offer[data-piece-price]").forEach((offer) => {
      const piecePrice = piecePriceFromOffer(offer);
      const basePiecePrice = basePiecePriceFromOffer(offer);
      if (!piecePrice) {
        return;
      }
      const slot = offer.closest(".product-price-slot, .product-footer");
      const form = slot?.closest("form") || offer.closest(".product-card")?.querySelector("form");
      const variant = offer.getAttribute("data-price-variant");
      const pieces = variant === "catalog" ? SMALL_PACK_QUANTITY : selectedCatalogPieces(form);
      const promoLine = offer.querySelector(".price-promo-line");
      const unitLine = offer.querySelector(".price-unit-line");
      const promoActive = Boolean(promoLine && basePiecePrice && basePiecePrice !== piecePrice);
      if (promoLine) {
        promoLine.hidden = !promoActive;
        const wasElement = promoLine.querySelector("[data-strike]");
        const valueElement = promoLine.querySelector("[data-part='price']:not([data-strike])");
        if (wasElement) {
          wasElement.textContent = formatReais(basePiecePrice);
        }
        if (valueElement) {
          valueElement.textContent = formatReais(piecePrice);
        }
      }
      if (unitLine) {
        unitLine.hidden = promoActive;
        if (!promoActive) {
          const unitText = offer.querySelector(".price-unit-line");
          if (unitText) {
            unitText.textContent = formatCopyText(copy.text.perPiecePriceTemplate, {
              price: formatReais(piecePrice),
            });
          }
        }
      }
      const totalElement = offer.querySelector(".price-total-line");
      if (!totalElement) {
        return;
      }
      const total = formatReais(piecePrice * pieces);
      const labelElement = totalElement.querySelector(".price-total-label");
      const amountElement = totalElement.querySelector(".price-total-amount");
      if (!labelElement || !amountElement) {
        return;
      }
      if (variant === "catalog") {
        labelElement.textContent = formatCopyText(copy.text.totalForQuantityLabelTemplate, {
          pieces,
          total: "",
        });
        amountElement.textContent = total;
        return;
      }
      labelElement.textContent = formatCopyText(copy.text.totalPriceForQuantityTemplate, {
        pieceWord: pieceWord(pieces),
        pieces,
        total: "",
      });
      amountElement.textContent = total;
    });
  }
  function mixBreakdownLine(item) {
    const definition = currentProductPieceMixById.get(productIdFromCartItem(item));
    if (!definition) {
      return null;
    }
    const pieces = packOf(item);
    const division =
      "kind" in definition && definition.kind === "easy-assembly"
        ? easyAssemblyDivision(pieces, definition)
        : formatMixDivision(pieces, definition, copy.text.listJoinerComma, copy.text.listJoinerAnd);
    return `${pieces}${pieceWord(pieces)}: ${division}`;
  }
  function couponActive() {
    return appliedCoupon.length > 0 && appliedCouponDiscountPercentage > 0;
  }
  function couponDiscountLabel() {
    return formatCopyText(copy.text.couponDiscountPercentageTemplate, {
      percentage: appliedCouponDiscountPercentage,
    });
  }
  function payReais(value) {
    if (!value || !couponActive()) {
      return value;
    }
    return (
      Math.round(value * (PERCENTAGE_BASE - appliedCouponDiscountPercentage)) / PERCENTAGE_BASE
    );
  }
  function syncSheetDeal() {
    document.querySelectorAll(".product-price-slot").forEach((slot) => {
      const offer = slot.querySelector(".price-offer[data-piece-price]");
      const piecePrice = piecePriceFromOffer(offer);
      const form = slot.closest("form");
      const base = piecePrice
        ? piecePrice * selectedCatalogPieces(form)
        : parseReais(offer?.querySelector(".price-value")?.textContent);
      const deal = slot.querySelector(".coupon-deal");
      if (!offer || !deal) {
        return;
      }
      if (!couponActive() || !base) {
        deal.hidden = true;
        return;
      }
      deal.hidden = false;
      deal.querySelector(".price-strike").textContent = formatReais(base);
      deal.querySelector(".coupon-now").textContent = formatReais(payReais(base));
      deal.querySelector(".coupon-off").textContent = formatCopyText(
        copy.text.couponDiscountOfferTemplate,
        { discount: couponDiscountLabel() },
      );
    });
  }
  return {
    basePiecePriceFromOffer,
    couponActive,
    couponDiscountLabel,
    formatEventDate,
    formatReais,
    lineReais,
    mixBreakdownLine,
    parseReais,
    payReais,
    piecePriceFromOffer,
    productIdFromCartItem,
    resolvedUnitForCartItem,
    selectedCatalogPieces,
    syncProductPiecePrices,
    syncSheetDeal,
  };
}

import type { setControlDisabled } from "#scripts/disabled-reason.ts";
import { POSTAL_CODE_DIGIT_COUNT } from "#shop/shop-constants.ts";
import { copy, formatCopyText } from "#source/copy.ts";

type CartItem = {
  eventDate?: string;
  gender?: string;
  image?: string;
  imageAlt?: string;
  name: string;
  notes?: string;
  page?: string;
  personAge?: string;
  personName?: string;
  price?: string;
  quantity?: number;
  units?: string;
};

type ResolvedCartUnitPrice = {
  final: number;
};

type ShopCartViewDependencies = {
  appliedCoupon: string;
  assetPath: (path: string) => string;
  bump: (element: Element | null) => void;
  cart: CartItem[];
  cartClear: Element | null;
  cartCounts: Element[];
  cartEmpty: HTMLElement | null;
  cartItemTemplate: HTMLTemplateElement | null;
  cartList: HTMLElement | null;
  cartMessage: () => string;
  cartSend: HTMLAnchorElement | null;
  cartToggle: HTMLElement | null;
  cartTotal: () => number;
  couponActive: () => boolean;
  formatReais: (value: number) => string;
  lineReais: (item: CartItem) => number;
  packOf: (item: CartItem) => number;
  parseReais: (value: string) => number;
  payReais: (value: number) => number;
  prefersReduce: () => boolean;
  readSavedCoupon: () => string;
  readSavedPostalCode: () => string;
  refreshOrderLinks: () => void;
  resolvedUnitForCartItem: (item: CartItem) => ResolvedCartUnitPrice | null;
  setControlDisabled: typeof setControlDisabled;
  syncClearTip: () => void;
  syncSheetDeal: () => void;
  whatsappNumber: string;
};

export function createShopCartView(dependencies: ShopCartViewDependencies) {
  const {
    appliedCoupon,
    whatsappNumber,
    bump,
    cartTotal,
    assetPath,
    cart,
    cartClear,
    cartCounts,
    cartEmpty,
    cartItemTemplate,
    cartList,
    cartMessage,
    cartSend,
    cartToggle,
    couponActive,
    formatReais,
    lineReais,
    packOf,
    parseReais,
    payReais,
    prefersReduce,
    readSavedCoupon,
    readSavedPostalCode,
    refreshOrderLinks,
    resolvedUnitForCartItem,
    setControlDisabled: disableControl,
    syncClearTip,
    syncSheetDeal,
  } = dependencies;
  let lastCartTotal: number | null = null;
  function productOrderText(root: HTMLElement) {
    const product = root.querySelector(".product-title")?.textContent.trim();
    const form = root.querySelector<HTMLFormElement>(".product-personal");
    if (!product || !form) {
      return copy.text.quickOrderWhatsAppGreeting;
    }
    const lines = [formatCopyText(copy.text.productOrderWhatsAppTemplate, { product })];
    const details: [string, string | undefined][] = [
      [
        copy.text.cartSummaryNameTemplate,
        form.querySelector<HTMLInputElement>("[name=person-name]")?.value.trim(),
      ],
      [
        copy.text.cartSummaryAgeTemplate,
        form.querySelector<HTMLInputElement>("[name=person-age]")?.value.trim(),
      ],
      [
        copy.text.cartMessageGenderTemplate,
        form.querySelector<HTMLInputElement>("[name=person-gender]:checked")?.value.trim(),
      ],
      [
        copy.text.cartMessageEventDateTemplate,
        form.querySelector<HTMLInputElement>("[name=event-date]")?.value.trim(),
      ],
      [
        copy.text.cartSummaryPieceCountTemplate,
        form.querySelector<HTMLInputElement>("[name=person-units]:checked")?.value.trim(),
      ],
    ];
    for (const [template, value] of details) {
      if (value) {
        lines.push(formatCopyText(template, { value }));
      }
    }
    const notes = form.querySelector<HTMLTextAreaElement>("[name=person-notes]")?.value.trim();
    if (notes) {
      lines.push(formatCopyText(copy.text.productOrderNotesTemplate, { value: notes }));
    }
    let couponCode = appliedCoupon || readSavedCoupon();
    if (!couponCode && root.querySelector('.coupon-status[data-state="ok"]')) {
      couponCode = root.querySelector<HTMLInputElement>(".coupon-input")?.value || "";
    }
    if (couponCode) {
      lines.push("");
      lines.push(
        formatCopyText(copy.text.cartMessageCouponTemplate, {
          code: couponCode,
        }),
      );
    }
    const freightResult = root.querySelector('.freight-result[data-state="ok"]');
    const postalCode =
      readSavedPostalCode() ||
      (freightResult ? root.querySelector<HTMLInputElement>(".freight input")?.value || "" : "");
    if (postalCode.replace(/\D/g, "").length === POSTAL_CODE_DIGIT_COUNT) {
      lines.push(
        formatCopyText(copy.text.cartSummaryPostalCodeTemplate, {
          value: postalCode,
        }),
      );
    }
    lines.push("");
    lines.push(
      formatCopyText(copy.text.productOrderLinkTemplate, {
        url: location.href,
      }),
    );
    return lines.join("\n");
  }
  function updateCartSendControl() {
    if (!cartSend) {
      return;
    }
    const total = cartTotal();
    if (total === 0) {
      cartSend.removeAttribute("href");
      cartSend.removeAttribute("rel");
      cartSend.removeAttribute("target");
      disableControl(cartSend, false, copy.text.nothingInCartToSendToast);
      return;
    }
    cartSend.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(cartMessage())}`;
    cartSend.rel = "noopener";
    cartSend.target = "_blank";
    disableControl(cartSend, true, "");
  }
  function kitArt(name) {
    const card = [...document.querySelectorAll(".product-card")].find(
      (node) => node.querySelector("h3")?.textContent.trim() === name,
    );
    const image = card?.querySelector(".product-art");
    return {
      alt: image?.getAttribute("alt") || "",
      src: image?.getAttribute("src") || "",
    };
  }
  function applyCartLinePricing(prices, money) {
    const line = prices.querySelector(".cart-line");
    if (!line) {
      return;
    }
    const couponApplies = couponActive();
    line.textContent = formatReais(money);
    line.toggleAttribute("data-strike", couponApplies);
    let pay = prices.querySelector(".cart-pay");
    if (couponApplies) {
      if (!pay) {
        const template = document.querySelector('[data-part="cart-pay-template"]');
        pay =
          template instanceof HTMLTemplateElement
            ? template.content.firstElementChild.cloneNode(true)
            : null;
      }
      if (pay) {
        prices.append(pay);
      }
      if (pay) {
        pay.textContent = formatReais(payReais(money));
      }
      return;
    }
    pay?.remove();
    line.textContent = formatReais(money);
  }
  function paintCartTotalValues(box, kitsTotal) {
    const showStrike = couponActive() && kitsTotal;
    if (showStrike) {
      const template = document.querySelector('[data-part="cart-total-price-template"]');
      if (template instanceof HTMLTemplateElement) {
        box.replaceChildren(template.content.cloneNode(true));
      }
      const strike = box.querySelector(".cart-line");
      const totalValue = box.querySelector(".cart-pay");
      if (strike) {
        strike.setAttribute("data-strike", "");
        strike.textContent = formatReais(kitsTotal);
      }
      if (totalValue) {
        totalValue.textContent = formatReais(couponActive() ? payReais(kitsTotal) : kitsTotal);
      }
      return;
    }
    const template = document.querySelector('[data-part="cart-pay-template"]');
    if (template instanceof HTMLTemplateElement) {
      box.replaceChildren(template.content.cloneNode(true));
    }
    const totalValue = box.querySelector(".cart-pay");
    if (totalValue) {
      totalValue.textContent = formatReais(kitsTotal);
    }
  }
  function renderCart(flags) {
    if (!cartToggle || !cartList || cartCounts.length === 0 || !cartSend) {
      return;
    }
    const total = cartTotal();
    const changed = lastCartTotal != null && lastCartTotal !== total;
    cartCounts.forEach((count) => {
      count.textContent = String(total);
      count.hidden = total === 0;
    });
    if (changed) {
      if (prefersReduce()) {
        cartToggle.removeAttribute("data-bump");
        cartCounts.forEach((count) => count.removeAttribute("data-bump"));
      } else {
        bump(cartToggle);
        bump(document.querySelector("[data-part='cart-edge']"));
      }
    }
    lastCartTotal = total;
    cartToggle.setAttribute(
      "aria-label",
      total
        ? formatCopyText(copy.text.openCartWithCountAriaLabelTemplate, {
            count: total,
            kitWord: total === 1 ? copy.text.cartKitSingular : copy.text.cartKitPlural,
          })
        : copy.text.openCartAriaLabel,
    );
    cartList.replaceChildren();
    cart.forEach((item, index) => {
      const templateItem = cartItemTemplate?.content.firstElementChild?.cloneNode(true);
      if (!(templateItem instanceof HTMLLIElement)) {
        return;
      }
      const row = templateItem;
      if (flags && flags.enterIndex === index && !prefersReduce()) {
        row.setAttribute("data-in", "");
      }
      if (flags && flags.tickIndex === index && !prefersReduce()) {
        row.setAttribute("data-tick", "");
      }
      const art = kitArt(item.name);
      const thumb = row.querySelector(".cart-thumb");
      if (thumb instanceof HTMLImageElement) {
        thumb.src = item.image ? assetPath(item.image) : art.src;
        thumb.alt = item.imageAlt || art.alt || item.name;
        if (!thumb.src) {
          thumb.hidden = true;
        }
      }
      const title = row.querySelector("strong");
      if (title) {
        title.textContent = item.name;
      }
      const openPage = () => {
        const href = item.page;
        if (href) {
          location.href = href;
        }
      };
      thumb?.addEventListener("click", openPage);
      title?.addEventListener("click", openPage);
      row.addEventListener("click", (event) => {
        if (event.target.closest("button")) {
          return;
        }
        openPage();
      });
      const prices = row.querySelector(".cart-prices");
      const priced = resolvedUnitForCartItem(item);
      const unit = priced ? priced.final : parseReais(item.price);
      const money = lineReais(item);
      if (!unit || !(prices instanceof HTMLElement)) {
        if (prices instanceof HTMLElement) {
          prices.hidden = true;
        }
      } else {
        prices.hidden = false;
        const unitElement = prices.querySelector(".cart-unit");
        if (unitElement) {
          unitElement.textContent = formatCopyText(copy.text.perPiecePriceTemplate, {
            price: formatReais(unit),
          });
        }
        applyCartLinePricing(prices, money);
      }
      const person = [item.personName, item.personAge, item.gender]
        .map((part) => (part || "").trim())
        .filter(Boolean)
        .join(" · ");
      const personElement = row.querySelector(".cart-person");
      if (personElement) {
        personElement.textContent = person;
        personElement.hidden = !person;
      }
      if ((item.notes || "").trim()) {
        const note = document.createElement("span");
        note.className = "cart-notes";
        note.textContent = copy.text.cartMessageWithObservations;
        personElement?.after(note);
      }
      const quantity = row.querySelector(".cart-quantity span");
      if (quantity) {
        quantity.textContent = String(packOf(item));
      }
      if (quantity && flags && flags.tickIndex === index && !prefersReduce()) {
        quantity.setAttribute(flags.tickDirection === "down" ? "data-down" : "data-up", "");
      }
      row.dataset.index = String(index);
      cartList.appendChild(row);
    });
    const kitsTotal = cart.reduce((sum, item) => sum + lineReais(item), 0);
    const foot = document.querySelector(".cart-foot");
    if (foot) {
      const totalElement = foot.querySelector(".cart-total");
      if (!(totalElement instanceof HTMLElement)) {
        return;
      }
      const totalLabel = totalElement.querySelector(copy.text.cartScopeFirstSpanSelector);
      if (totalLabel) {
        totalLabel.textContent = copy.text.cartTotalLabel;
      }
      const freight = foot.querySelector(".freight");
      if (freight) {
        freight.after(totalElement);
      } else {
        foot.append(totalElement);
      }
      const box = totalElement.querySelector(".cart-total-values");
      if (box) {
        paintCartTotalValues(box, kitsTotal);
      }
      totalElement.hidden = kitsTotal === 0;
    }
    syncSheetDeal();
    if (cartEmpty) {
      cartEmpty.hidden = cart.length > 0;
    }
    if (cartClear) {
      syncClearTip();
    }
    updateCartSendControl();
    if (window.__atelieOrdersReady) {
      refreshOrderLinks();
    }
  }
  return { productOrderText, renderCart, updateCartSendControl };
}

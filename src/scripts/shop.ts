import type { PromotionRule } from "#source/promotions.ts";
import {
  clearMovedTooltips,
  startDisabledTooltips,
  setControlDisabled,
} from "#scripts/disabled-reason.ts";
import { createShopCartActions } from "#shop/shop-cart-actions.ts";
import { createShopCartMessages } from "#shop/shop-cart-messages.ts";
import { initializeShopCartPanel } from "#shop/shop-cart-panel.ts";
import { createShopCartView } from "#shop/shop-cart-view.ts";
import {
  BULK_PACK_QUANTITY,
  COUPON_CODE_LENGTH,
  COUPON_FEEDBACK_DELAY_IN_MILLISECONDS,
  FREIGHT_LOOKUP_FLOOR_IN_MILLISECONDS,
  LARGE_PACK_QUANTITY,
  MAXIMUM_ITEM_QUANTITY,
  MEDIUM_PACK_QUANTITY,
  POSTAL_CODE_DIGIT_COUNT,
  SMALL_PACK_QUANTITY,
  TIP_HIDE_DELAY_IN_MILLISECONDS,
} from "#shop/shop-constants.ts";
import { initializeShopDom } from "#shop/shop-dom.ts";
import { initializeShopFloats } from "#shop/shop-floats.ts";
import { initializeShopForms } from "#shop/shop-forms.ts";
import { initializeShopPage } from "#shop/shop-page.ts";
import { createShopPricing } from "#shop/shop-pricing.ts";
import { createShopProductGallery } from "#shop/shop-product-gallery.ts";
import { initializeShopProducts } from "#shop/shop-products.ts";
import { copy, formatCopyText } from "#source/copy.ts";
import { getCoupon } from "#source/coupon-repository.ts";
import { getShippingEstimate } from "#source/shipping-repository.ts";
import { store } from "#source/store.ts";

function startShop() {
  initializeShopDom();
  document.querySelector('link[data-part="font-stylesheet"]')?.setAttribute("media", "all");
  const cartPanels = [...document.querySelectorAll("[data-part='cart-panel']")];
  let appliedCoupon = "";
  let appliedCouponDiscountPercentage = 0;
  const navigationState = { isHeaderNavigationScrolling: false };
  const persistedPanel = cartPanels.find(
    (panel) => panel.parentElement === document.documentElement,
  );
  const keptPanel = persistedPanel ?? cartPanels[0];
  for (const panel of cartPanels) {
    if (panel !== keptPanel) {
      panel.remove();
    }
  }
  if (document.body.dataset.shop !== "true") {
    return;
  }
  const cartPanel = document.querySelector("[data-part='cart-panel']");
  const cartToggle = document.querySelector("[data-part='cart-toggle']");
  clearMovedTooltips();
  startDisabledTooltips();
  let isCartReady = false;
  const currentCatalogCategoryByProductId = {};
  const currentPiecePriceByProductId = {};
  let currentPromotionRules: readonly PromotionRule[] = [];
  const currentProductIdByRouteSlug = new Map();
  const currentProductPieceMixById = new Map();
  const shopPricing = createShopPricing({
    appliedCoupon: () => appliedCoupon,
    appliedCouponDiscountPercentage: () => appliedCouponDiscountPercentage,
    currentCatalogCategoryByProductId,
    currentPiecePriceByProductId,
    currentProductIdByRouteSlug,
    currentProductPieceMixById,
    currentPromotionRules: () => currentPromotionRules,
    packOf,
  });
  const {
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
    syncProductPiecePrices,
    syncSheetDeal,
  } = shopPricing;
  const productGallery = createShopProductGallery({
    currentCatalogCategoryByProductId,
    currentPiecePriceByProductId,
    currentProductIdByRouteSlug,
    currentProductPieceMixById,
    getCurrentPromotionRules: () => currentPromotionRules,
    setCurrentPromotionRules: (rules) => {
      currentPromotionRules = rules;
    },
    syncProductPiecePrices,
  });
  const {
    assetPath,
    cartImageSource,
    hydrateProductGallery,
    initializeProductImageGallery,
    scheduleProductArt,
  } = productGallery;
  document.documentElement.style.setProperty(
    "--slate-placeholder",
    JSON.stringify(copy.text.writeOnBoardPrompt),
  );
  const WHATSAPP_NUMBER = store.whatsapp.number;
  const EMPTY_ORDER_TEXT = copy.text.quickOrderWhatsAppGreeting;
  const yearElement = document.querySelector("[data-part='year']");
  if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  }
  if (cartPanel && cartPanel.parentElement !== document.documentElement) {
    document.documentElement.appendChild(cartPanel);
  }
  const cartList = document.querySelector("[data-part='cart-list']");
  const cartItemTemplate = document.querySelector("template[data-part='cart-item-template']");
  const cartEmpty = document.querySelector("[data-part='cart-empty']");
  document.querySelectorAll(".cart-empty-art").forEach((art) => {
    if (art.childElementCount) {
      return;
    }
    art.innerHTML = `<svg viewBox="0 0 168 140" aria-hidden="true">
    <ellipse cx="84" cy="128" rx="46" ry="8" fill="var(--personalization-art-pink-mid)" opacity="0.45"/>
    <path class="gift-spark" d="M28 34 l3 7 7 2-7 3-2 7-3-7-7-2 7-3z" fill="var(--personalization-accent-princess)"/>
    <path class="gift-spark" d="M136 28 l2.4 5.2 5.4 1.4-5.4 2-1.6 5.4-2-5.2-5.4-1.6 5.2-2z" fill="var(--personalization-accent-butterfly)"/>
    <rect x="30" y="62" width="108" height="58" rx="14" fill="var(--color-rose-460)"/>
    <rect x="30" y="96" width="108" height="24" rx="12" fill="var(--personalization-art-pink-deep)"/>
    <rect x="22" y="50" width="124" height="20" rx="8" fill="var(--personalization-accent-butterfly)"/>
    <path d="M84 50 v70" stroke="var(--personalization-art-gold-pale)" stroke-width="8" stroke-linecap="round"/>
    <g class="gift-bow">
      <path d="M84 54 c-14-24-40-10-28 6 8 10 28 6 28-6z" fill="var(--personalization-accent-princess)"/>
      <path d="M84 54 c14-24 40-10 28 6-8 10-28 6-28-6z" fill="var(--personalization-art-gold-soft)"/>
      <circle cx="84" cy="55" r="6" fill="var(--personalization-art-gold-pale)"/>
    </g>
  </svg>`;
  });
  const cartCounts = [...document.querySelectorAll("[data-part='cart-count']")];
  const cartSend = document.querySelector("[data-part='cart-send']");
  const cartClear = document.querySelector("[data-part='cart-clear']");
  const cartClose = document.querySelector("[data-part='cart-close']");
  const CART_KEY = "atelie-cart";
  function packOf(item) {
    const packs = [
      SMALL_PACK_QUANTITY,
      MEDIUM_PACK_QUANTITY,
      LARGE_PACK_QUANTITY,
      BULK_PACK_QUANTITY,
    ];
    const value = Number(item?.units);
    return packs.includes(value) ? value : SMALL_PACK_QUANTITY;
  }
  let cart = [];
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    if (Array.isArray(saved)) {
      cart = saved
        .filter((item) => item && item.name && item.quantity > 0)
        .map((item) => {
          const page = typeof item.page === "string" ? item.page : "";
          return {
            color: typeof item.color === "string" ? item.color : "",
            eventDate: typeof item.eventDate === "string" ? item.eventDate : "",
            gender: typeof item.gender === "string" ? item.gender : "",
            image: typeof item.image === "string" ? item.image : "",
            imageAlt: typeof item.imageAlt === "string" ? item.imageAlt : "",
            name: String(item.name),
            notes: typeof item.notes === "string" ? item.notes : "",
            page,
            personAge: typeof item.personAge === "string" ? item.personAge : "",
            personName: typeof item.personName === "string" ? item.personName : "",
            price: item.price && item.price !== copy.text.madeToOrder ? String(item.price) : "",
            quantity: Math.min(MAXIMUM_ITEM_QUANTITY, Math.max(1, Number(item.quantity) || 1)),
            units: typeof item.units === "string" ? item.units : "",
          };
        });
    }
  } catch {
    cart = [];
  }
  isCartReady = true;
  const COUPON_KEY = "atelie-coupon";
  function readSavedCoupon() {
    try {
      return sessionStorage.getItem(COUPON_KEY) || "";
    } catch {
      return "";
    }
  }
  let couponLookupToken = 0;
  let couponStatusState = "";
  let couponStatusText = "";
  let freightStatusState = "";
  let freightStatusText = "";
  function writeSavedCoupon() {
    try {
      if (appliedCoupon) {
        sessionStorage.setItem(COUPON_KEY, appliedCoupon);
      } else {
        sessionStorage.removeItem(COUPON_KEY);
      }
    } catch {}
  }
  function prefersReduce() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function showTipElement(element) {
    if (!element) {
      return;
    }
    window.clearTimeout(element._tipTimer);
    const token = (element._tipToken || 0) + 1;
    element._tipToken = token;
    element.hidden = false;
    if (prefersReduce()) {
      element.setAttribute("data-in", "");
      return;
    }
    element.removeAttribute("data-in");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (element._tipToken !== token) {
          return;
        }
        element.setAttribute("data-in", "");
      });
    });
  }
  function hideTipElement(element) {
    if (!element || element.hidden) {
      return;
    }
    window.clearTimeout(element._tipTimer);
    element._tipToken = (element._tipToken || 0) + 1;
    element.removeAttribute("data-in");
    if (prefersReduce()) {
      element.hidden = true;
      return;
    }
    element._tipTimer = window.setTimeout(() => {
      if (!element.hasAttribute("data-in")) {
        element.hidden = true;
      }
    }, TIP_HIDE_DELAY_IN_MILLISECONDS);
  }
  let cartView: ReturnType<typeof createShopCartView> | null = null;
  function productOrderText(root: HTMLElement) {
    return cartView?.productOrderText(root) || "";
  }
  function renderCart(flags) {
    cartView?.renderCart(flags);
  }
  function updateCartSendControl() {
    cartView?.updateCartSendControl();
  }
  function bump(element) {
    if (!element || prefersReduce()) {
      return;
    }
    element.removeAttribute("data-bump");
    void element.offsetWidth;
    element.setAttribute("data-bump", "");
  }
  function saveCart(flags) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    renderCart(flags);
  }
  function cartTotal() {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }
  function shippingProductsForCart() {
    const cartProducts = cart.flatMap((item) => {
      const productId = productIdFromCartItem(item);
      if (!productId) {
        return [];
      }
      return [
        {
          productId,
          quantity: packOf(item) * item.quantity,
        },
      ];
    });
    if (cartProducts.length > 0) {
      return cartProducts;
    }
    const productForm = document.querySelector(".product-personal");
    const routeSlug =
      location.pathname
        .split("/")
        .at(-1)
        ?.replace(/\.html$/u, "") || "";
    const productId = currentProductIdByRouteSlug.get(routeSlug);
    if (!productForm || !productId) {
      return [];
    }
    return [
      {
        productId,
        quantity: Number(
          productForm.querySelector("[name=person-units]:checked")?.value || SMALL_PACK_QUANTITY,
        ),
      },
    ];
  }
  let _freightNote = "";
  let freightTimer = 0;
  const shopCartMessages = createShopCartMessages({
    cart,
    couponActive,
    formatEventDate,
    getAppliedCoupon: () => appliedCoupon,
    mixBreakdownLine,
    readSavedCoupon,
    readSavedPostalCode,
  });
  function cartMessage() {
    return shopCartMessages.cartMessage();
  }
  cartView = createShopCartView({
    appliedCoupon,
    assetPath,
    bump,
    cart,
    cartClear,
    cartCounts,
    cartEmpty,
    cartItemTemplate,
    cartList,
    cartMessage,
    cartSend,
    cartToggle,
    cartTotal,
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
    setControlDisabled,
    syncClearTip,
    syncSheetDeal,
    whatsappNumber: WHATSAPP_NUMBER,
  });
  function orderText() {
    const bits = [];
    if (isCartReady && cart.length) {
      bits.push(cartMessage());
    } else {
      const productDetail = document.querySelector<HTMLElement>(".product-detail");
      if (productDetail) {
        bits.push(productOrderText(productDetail));
      }
    }
    return bits.join("\n\n");
  }
  function refreshOrderLinks() {
    const text = orderText();
    document.querySelectorAll("[data-slot='product-order']").forEach((link) => {
      const root = link.closest<HTMLElement>(".product-detail");
      if (root) {
        link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(productOrderText(root))}`;
      }
    });
    document.querySelectorAll("[data-order='whatsapp']").forEach((link) => {
      link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text || EMPTY_ORDER_TEXT)}`;
      link.removeAttribute("aria-disabled");
    });
  }
  function syncClearTip() {
    setControlDisabled(cartClear, cart.length > 0, copy.text.nothingToEmptyCartToast);
  }
  cartClear?.addEventListener("click", () => {
    if (!cart.length) {
      return;
    }
    cart.splice(0);
    saveCart();
  });
  const { addKit } = createShopCartActions({ cart, saveCart });
  const cartEdge = document.querySelector("[data-part='cart-edge']");
  if (!(cartEdge instanceof HTMLButtonElement)) {
    return;
  }
  const cartPanelState = initializeShopCartPanel({
    cartClose,
    cartEdge,
    cartList,
    cartPanel,
    cartToggle,
    hideTipElement,
    prefersReduce,
    syncCheckoutFieldMirrors,
  });
  const { closeCart, hidePageTip, openCart, pageTip, pageTipState, syncCartEdgeVisibility } =
    cartPanelState;
  const shopPage = initializeShopPage({
    cartPanel,
    closeCart,
    navigationState,
    productOrderText,
    refreshOrderLinks,
    whatsappNumber: WHATSAPP_NUMBER,
  });
  const { applyFilter, hydrateCategories, hydrateFeedbacks } = shopPage;
  const { maskPostalCode } = initializeShopForms({ whatsappNumber: WHATSAPP_NUMBER });
  initializeShopProducts({
    addKit,
    applyFilter,
    assetPath,
    cartImageSource,
    cartPanel,
    cartToggle,
    closeCart,
    currentCatalogCategoryByProductId,
    currentPiecePriceByProductId,
    currentProductIdByRouteSlug,
    currentProductPieceMixById,
    formatReais,
    getCurrentPromotionRules: () => currentPromotionRules,
    hidePageTip,
    hydrateCategories,
    hydrateFeedbacks,
    hydrateProductGallery,
    initializeProductImageGallery,
    openCart,
    piecePriceFromOffer,
    prefersReduce,
    scheduleProductArt,
    setPromotionRules: (rules) => {
      currentPromotionRules = rules;
    },
    syncProductPiecePrices,
    syncSheetDeal,
  });
  function normalizeCoupon(raw) {
    return (raw || "")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, COUPON_CODE_LENGTH);
  }
  function couponNote(row) {
    let note = row.nextElementSibling;
    if (!note || !note.classList.contains("coupon-status")) {
      note = document.createElement("p");
      note.className = "coupon-status";
      note.setAttribute("role", "status");
      row.after(note);
    }
    note.hidden = false;
    return note;
  }
  function checkoutTargets(selector) {
    const elements = [...document.querySelectorAll(selector)];
    if (cartPanel && !cartPanel.hidden) {
      return elements.filter((element) => cartPanel.contains(element));
    }
    return elements;
  }
  function syncCheckoutFieldMirrors() {
    document.querySelectorAll(".coupon-input").forEach((input) => {
      input.value = appliedCoupon;
    });
    document.querySelectorAll('.field-action-row[data-field-action="coupon"]').forEach((row) => {
      const note = couponNote(row);
      note.textContent = couponStatusText;
      if (couponStatusState) {
        note.dataset.state = couponStatusState;
      } else {
        note.removeAttribute("data-state");
      }
    });
    document.querySelectorAll(".freight input").forEach((input) => {
      input.value = readSavedPostalCode();
    });
    document.querySelectorAll(".freight-result").forEach((result) => {
      result.textContent = freightStatusText;
      if (freightStatusState) {
        result.dataset.state = freightStatusState;
      } else {
        result.removeAttribute("data-state");
      }
    });
    document.querySelectorAll(".freight").forEach((form) => {
      form.removeAttribute("data-calculating");
    });
    document.querySelectorAll(".coupon-input, .freight input").forEach((input) => {
      input.removeAttribute("data-shake");
      input.removeAttribute("data-touched");
    });
    syncCouponButtons();
    syncFreightButtons();
  }
  function showCouponStatus(state, text, onlyRow) {
    couponStatusState = state;
    couponStatusText = text;
    checkoutTargets('.field-action-row[data-field-action="coupon"]').forEach((row) => {
      if (onlyRow && row !== onlyRow) {
        return;
      }
      const note = couponNote(row);
      note.dataset.state = state;
      note.textContent = text;
    });
    refreshOrderLinks();
  }
  async function applyCoupon(raw, source) {
    const value = normalizeCoupon(raw);
    if (source) {
      source.value = value;
    }
    const lookupToken = ++couponLookupToken;
    appliedCoupon = "";
    appliedCouponDiscountPercentage = 0;
    writeSavedCoupon();
    refreshOrderLinks();
    syncSheetDeal();
    if (typeof renderCart === "function") {
      renderCart();
    }
    const row = source?.closest('.field-action-row[data-field-action="coupon"]') || null;
    showCouponStatus("loading", copy.text.applyingCouponMessage, row);
    const coupon = value ? await getCoupon(value) : null;
    if (lookupToken !== couponLookupToken) {
      return;
    }
    if (coupon) {
      appliedCoupon = coupon.code;
      appliedCouponDiscountPercentage = coupon.discountPercentage;
      checkoutTargets(".coupon-input").forEach((input) => {
        input.value = coupon.code;
        input.removeAttribute("data-shake");
      });
      writeSavedCoupon();
      showCouponStatus(
        "ok",
        formatCopyText(copy.text.couponAppliedMessageTemplate, {
          discount: couponDiscountLabel(),
        }),
      );
      syncSheetDeal();
      if (typeof renderCart === "function") {
        renderCart();
      }
      refreshOrderLinks();
      return;
    }
    if (source) {
      source.dataset.touched = "1";
      source.removeAttribute("data-shake");
      void source.offsetWidth;
      source.setAttribute("data-shake", "");
    }
    showCouponStatus("no", copy.text.invalidCouponMessage, row);
    syncSheetDeal();
  }
  async function restoreCoupon() {
    const lookupToken = ++couponLookupToken;
    const savedCoupon = readSavedCoupon();
    const coupon = savedCoupon ? await getCoupon(savedCoupon) : null;
    if (lookupToken !== couponLookupToken) {
      return;
    }
    if (!coupon || savedCoupon !== coupon.code) {
      writeSavedCoupon();
      return;
    }
    appliedCoupon = coupon.code;
    appliedCouponDiscountPercentage = coupon.discountPercentage;
    checkoutTargets(".coupon-input").forEach((input) => {
      input.value = coupon.code;
    });
    showCouponStatus(
      "ok",
      formatCopyText(copy.text.couponAppliedMessageTemplate, {
        discount: couponDiscountLabel(),
      }),
    );
    syncSheetDeal();
    renderCart();
    refreshOrderLinks();
  }
  try {
    localStorage.removeItem(COUPON_KEY);
    localStorage.removeItem("atelie-cep");
  } catch {}
  document.querySelectorAll(".coupon-input").forEach((input) => {
    input.value = appliedCoupon;
    input.addEventListener("input", () => {
      couponLookupToken += 1;
      const row = input.closest('.field-action-row[data-field-action="coupon"]');
      const status = row?.nextElementSibling;
      couponStatusState = "";
      couponStatusText = "";
      if (status instanceof HTMLElement && status.classList.contains("coupon-status")) {
        status.textContent = "";
        status.removeAttribute("data-state");
      }
      const next = normalizeCoupon(input.value);
      if (input.value === next) {
        return;
      }
      const position = input.selectionStart;
      input.value = next;
      if (position != null) {
        input.setSelectionRange(position, position);
      }
    });
    input.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") {
        return;
      }
      event.preventDefault();
      applyCoupon(input.value, input);
    });
  });
  void restoreCoupon();
  document.querySelectorAll(".coupon-input").forEach((input) => {
    input.addEventListener("input", () => {
      syncCouponButtons();
    });
  });
  document.querySelectorAll(".button[data-slot='coupon']").forEach((button) => {
    button.addEventListener("click", () => {
      const field =
        button.parentElement?.querySelector(".coupon-input") ||
        button
          .closest('.field-action-row[data-field-action="coupon"]')
          ?.querySelector(".coupon-input");
      applyCoupon(field?.value || "", field);
    });
  });
  syncCouponButtons();
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") {
      return;
    }
    if (cartPanel && !cartPanel.hidden) {
      closeCart();
    }
  });
  cartList?.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    const row = button?.closest(".cart-item");
    if (!button || !row) {
      return;
    }
    const index = Number(row.dataset.index);
    const item = cart[index];
    if (!item) {
      return;
    }
    const packs = [
      SMALL_PACK_QUANTITY,
      MEDIUM_PACK_QUANTITY,
      LARGE_PACK_QUANTITY,
      BULK_PACK_QUANTITY,
    ];
    const packAt = packs.indexOf(packOf(item));
    if (button.dataset.action === "inc" && packAt < packs.length - 1) {
      item.units = String(packs[packAt + 1]);
      saveCart({ tickDirection: "up", tickIndex: index });
    } else if (button.dataset.action === "dec" && packAt > 0) {
      item.units = String(packs[packAt - 1]);
      saveCart({ tickDirection: "down", tickIndex: index });
    } else if (button.dataset.action === "remove" || button.dataset.action === "dec") {
      cart.splice(index, 1);
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
      if (prefersReduce()) {
        saveCart();
        return;
      }
      const height = row.offsetHeight;
      row.style.boxSizing = "border-box";
      row.style.height = `${height}px`;
      row.style.overflow = "hidden";
      row.style.transition = copy.text.detailsTransitionCss;
      cartList.style.pointerEvents = "none";
      let hasSettled = false;
      const done = (transitionEvent) => {
        if (
          transitionEvent &&
          (transitionEvent.target !== row || transitionEvent.propertyName !== "height")
        ) {
          return;
        }
        if (hasSettled) {
          return;
        }
        hasSettled = true;
        cartList.style.pointerEvents = "";
        saveCart();
      };
      window.requestAnimationFrame(() => {
        row.setAttribute("data-leaving", "");
        row.style.height = "0px";
        row.style.marginBottom = "-12px";
        row.style.paddingTop = "0px";
        row.style.paddingBottom = "0px";
        row.style.opacity = "0";
        row.style.transform = "translateX(18px)";
        row.style.borderColor = "transparent";
      });
      row.addEventListener("transitionend", done);
      window.setTimeout(() => done(), COUPON_FEEDBACK_DELAY_IN_MILLISECONDS);
    }
  });
  cartSend?.addEventListener("click", (event) => {
    if (cartSend.getAttribute("aria-disabled") === "true") {
      event.preventDefault();
    }
  });
  if (cartClear && !cartClear.closest(".cart-clear-wrap")) {
    const host = cartClear.closest(".disabled-tooltip") ?? cartClear;
    const wrap = document.createElement("span");
    wrap.className = "cart-clear-wrap";
    host.before(wrap);
    wrap.appendChild(host);
  }
  syncProductPiecePrices();
  updateCartSendControl();
  renderCart();
  window.__atelieOrdersReady = true;
  refreshOrderLinks();
  function freightSentence(estimate) {
    return formatCopyText(copy.text.shippingEstimateTemplate, {
      high: formatReais(estimate.highInReais),
      low: formatReais(estimate.lowInReais),
      place: estimate.region,
    });
  }
  const POSTAL_CODE_STORAGE_KEY = "atelie-cep";
  const FREIGHT_ESTIMATE_STORAGE_KEY = "atelie-freight-estimate";
  function readSavedPostalCode() {
    try {
      return sessionStorage.getItem(POSTAL_CODE_STORAGE_KEY) || "";
    } catch {
      return "";
    }
  }
  function writeSavedPostalCode(value) {
    try {
      if (value) {
        sessionStorage.setItem(POSTAL_CODE_STORAGE_KEY, value);
      } else {
        sessionStorage.removeItem(POSTAL_CODE_STORAGE_KEY);
      }
    } catch {}
  }
  function readSavedFreightEstimate(postalCode) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(FREIGHT_ESTIMATE_STORAGE_KEY) || "null");
      if (
        saved &&
        typeof saved.postalCode === "string" &&
        saved.postalCode === postalCode &&
        typeof saved.text === "string"
      ) {
        return saved.text;
      }
    } catch {}
    return "";
  }
  function writeSavedFreightEstimate(postalCode, text) {
    try {
      sessionStorage.setItem(FREIGHT_ESTIMATE_STORAGE_KEY, JSON.stringify({ postalCode, text }));
    } catch {}
  }
  function clearSavedFreightEstimate() {
    try {
      sessionStorage.removeItem(FREIGHT_ESTIMATE_STORAGE_KEY);
    } catch {}
  }
  function showFreight(text, state) {
    _freightNote = "";
    const mark = state || "";
    const results = checkoutTargets(".freight-result");
    const sameText = results.every(
      (result) => result.textContent === text && result.dataset.state === mark,
    );
    if (sameText) {
      return;
    }
    freightStatusText = text;
    freightStatusState = mark;
    results.forEach((result) => {
      result.textContent = text;
      if (mark) {
        result.dataset.state = mark;
      } else {
        result.removeAttribute("data-state");
      }
    });
    refreshOrderLinks();
    renderCart();
  }
  function applyPostalCode(raw, source, announce) {
    const value = maskPostalCode(raw || "");
    if (value !== readSavedPostalCode()) {
      clearSavedFreightEstimate();
      freightStatusState = "";
      freightStatusText = "";
      showFreight("", "");
    }
    checkoutTargets(".freight input").forEach((input) => {
      if (input !== source) {
        input.value = value;
      }
    });
    if (source) {
      source.value = value;
    }
    writeSavedPostalCode(value);
    refreshOrderLinks();
    const digits = value.replace(/\D/g, "");
    window.clearTimeout(freightTimer);
    if (!announce) {
      return;
    }
    if (digits.length !== POSTAL_CODE_DIGIT_COUNT) {
      if (source) {
        source.dataset.touched = "1";
      }
      showFreight(copy.text.enterEightDigitPostalCodeMessage, "no");
      shakeFreight(source);
      syncFreightButtons();
      return;
    }
    checkoutTargets(".freight").forEach((form) => form.setAttribute("data-calculating", ""));
    freightStatusState = "loading";
    freightStatusText = copy.text.calculatingShippingMessage;
    checkoutTargets(".freight-result").forEach((result) => {
      result.textContent = copy.text.calculatingShippingMessage;
      result.dataset.state = "loading";
    });
    checkoutTargets(".freight .button").forEach((button) => {
      setControlDisabled(button, true, copy.text.shippingStillCalculatingToast);
    });
    const started = Date.now();
    const estimateRequest = getShippingEstimate({
      destinationPostalCode: digits,
      products: shippingProductsForCart(),
    });
    freightTimer = window.setTimeout(
      async () => {
        checkoutTargets(".freight").forEach((form) => form.removeAttribute("data-calculating"));
        const estimate = await estimateRequest;
        if (estimate) {
          const result = freightSentence(estimate);
          writeSavedFreightEstimate(digits, result);
          showFreight(result, "ok");
        } else {
          clearSavedFreightEstimate();
          if (source) {
            source.dataset.touched = "1";
          }
          showFreight(copy.text.unrecognizedPostalCodeMessage, "no");
          shakeFreight(source);
        }
        syncFreightButtons();
      },
      Math.max(
        FREIGHT_LOOKUP_FLOOR_IN_MILLISECONDS,
        FREIGHT_LOOKUP_FLOOR_IN_MILLISECONDS - (Date.now() - started),
      ),
    );
  }
  function shakeFreight(source) {
    checkoutTargets(".freight input").forEach((input) => {
      if (source && input !== source) {
        return;
      }
      input.removeAttribute("data-shake");
      void input.offsetWidth;
      input.setAttribute("data-shake", "");
    });
  }
  function syncCouponButtons() {
    checkoutTargets('.field-action-row[data-field-action="coupon"]').forEach((row) => {
      const input = row.querySelector(".coupon-input");
      const typed = (input?.value || "").trim();
      setControlDisabled(
        row.querySelector(".button[data-slot='coupon']"),
        true,
        typed ? copy.text.couponDoesNotMatchToast : copy.text.enterCouponToApplyToast,
      );
    });
  }
  function syncFreightButtons() {
    checkoutTargets(".freight").forEach((form) => {
      const input = form.querySelector("input");
      const digits = (input?.value || "").replace(/\D/g, "");
      setControlDisabled(
        form.querySelector("button[type=submit]"),
        true,
        digits.length === POSTAL_CODE_DIGIT_COUNT
          ? copy.text.postalCodeNotRecognizedToast
          : copy.text.enterPostalCodeToCalculateToast,
      );
    });
  }
  document.querySelectorAll(".freight").forEach((form) => {
    const input = form.querySelector("input");
    input?.addEventListener("input", () => {
      input.value = maskPostalCode(input.value);
      syncFreightButtons();
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const button = form.querySelector("button[type=submit]");
      if (button instanceof HTMLButtonElement && button.disabled) {
        return;
      }
      applyPostalCode(input?.value || "", input, true);
    });
  });
  applyPostalCode(readSavedPostalCode(), null, false);
  const savedPostalCode = readSavedPostalCode().replace(/\D/g, "");
  const savedFreightEstimate = readSavedFreightEstimate(savedPostalCode);
  if (savedPostalCode.length === POSTAL_CODE_DIGIT_COUNT && savedFreightEstimate) {
    showFreight(savedFreightEstimate, "ok");
  }
  syncFreightButtons();
  initializeShopFloats({
    hidePageTip,
    hideTipElement,
    navigationState,
    pageTip,
    pageTipState,
    prefersReduce,
    scheduleProductArt,
    showTipElement,
    syncCartEdgeVisibility,
    whatsappNumber: WHATSAPP_NUMBER,
  });
}

let shopNavigation = null;

function bootShop() {
  shopNavigation?.abort();
  shopNavigation = new AbortController();
  const signal = shopNavigation.signal;
  const nativeAdd = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function addShopListener(type, listener, options) {
    const extra = typeof options === "boolean" ? { capture: options } : { ...options };
    if (!extra.signal) {
      extra.signal = signal;
    }
    return nativeAdd.call(this, type, listener, extra);
  };
  try {
    startShop();
  } finally {
    EventTarget.prototype.addEventListener = nativeAdd;
  }
}

document.addEventListener("astro:before-swap", () => {
  window.__atelieOrdersReady = false;
});
document.addEventListener("astro:page-load", () => {
  if (!window.__atelieOrdersReady) {
    bootShop();
  }
});
bootShop();

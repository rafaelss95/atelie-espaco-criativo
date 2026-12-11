import {
  CART_CLOSE_FALLBACK_IN_MILLISECONDS,
  CART_ROW_STAGGER_IN_MILLISECONDS,
  CART_ROW_STAGGER_LIMIT,
} from "#shop/shop-constants.ts";
import { copy } from "#source/copy.ts";

type ShopCartPanelDependencies = {
  cartClose: Element | null;
  cartEdge: HTMLButtonElement;
  cartList: HTMLElement | null;
  cartPanel: HTMLElement | null;
  cartToggle: HTMLElement | null;
  hideTipElement: (element: HTMLElement) => void;
  prefersReduce: () => boolean;
  syncCheckoutFieldMirrors: () => void;
};

export function initializeShopCartPanel(dependencies: ShopCartPanelDependencies) {
  const {
    cartClose,
    cartEdge,
    cartList,
    cartPanel,
    cartToggle,
    hideTipElement,
    prefersReduce,
    syncCheckoutFieldMirrors,
  } = dependencies;
  const state = { cartCloseToken: 0 };
  let lockedScrollY = 0;
  function _blockCartScroll(event) {
    if (!document.documentElement.hasAttribute("data-cart-lock")) {
      return;
    }
    if (event.target.closest?.(".cart-scroll")) {
      return;
    }
    event.preventDefault();
  }
  function _blockCartKeys(event) {
    if (!document.documentElement.hasAttribute("data-cart-lock")) {
      return;
    }
    const keys = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "];
    if (!keys.includes(event.key)) {
      return;
    }
    if (event.target.closest?.(".cart-dialog")) {
      return;
    }
    event.preventDefault();
  }
  function _holdCartScroll() {
    const main = document.querySelector("main");
    if (!document.documentElement.hasAttribute("data-cart-lock") || !main) {
      return;
    }
    if (main.scrollTop !== lockedScrollY) {
      main.scrollTop = lockedScrollY;
    }
  }
  function setPageScroll(locked) {
    const root = document.documentElement;
    const main = document.querySelector("main");
    const on = root.hasAttribute("data-cart-lock");
    if (locked === on) {
      return;
    }
    root.toggleAttribute("data-cart-lock", locked);
    if (!main) {
      return;
    }
    if (locked) {
      lockedScrollY = main.scrollTop;
      main.style.overflow = "hidden";
      return;
    }
    main.style.overflow = "";
    if (main.scrollTop !== lockedScrollY) {
      main.scrollTop = lockedScrollY;
    }
  }
  document.addEventListener(
    "wheel",
    (event) => {
      if (!document.documentElement.hasAttribute("data-cart-lock")) {
        return;
      }
      if (event.target.closest(".cart-scroll")) {
        return;
      }
      event.preventDefault();
    },
    { passive: false },
  );
  cartEdge.addEventListener("click", (event) => {
    hidePageTip();
    event.preventDefault();
    event.stopPropagation();
    if (cartPanel && !cartPanel.hidden && cartPanel.hasAttribute("data-open")) {
      closeCart();
    } else {
      openCart();
    }
  });
  function syncCartEdgeVisibility() {
    const narrow = window.matchMedia("(max-width: 45rem)").matches;
    cartEdge.hidden = narrow;
  }
  const pageTip = document.createElement("div");
  pageTip.className = "fixed-tip";
  pageTip.setAttribute("aria-hidden", "true");
  pageTip.hidden = true;
  document.body.appendChild(pageTip);
  const pageTipState = { host: null };
  function hidePageTip() {
    pageTipState.host = null;
    hideTipElement(pageTip);
  }
  function openCart() {
    if (!cartPanel) {
      return;
    }
    const header = document.querySelector(".header");
    const offset = header ? Math.round(header.getBoundingClientRect().height) : 0;
    document.documentElement.style.setProperty("--header-offset", `${offset}px`);
    state.cartCloseToken += 1;
    setPageScroll(true);
    cartPanel.hidden = false;
    cartPanel.removeAttribute("data-closing");
    cartEdge.dataset.tip = copy.text.closeButton;
    cartEdge.setAttribute("aria-label", copy.text.closeCartAriaLabel);
    if (prefersReduce()) {
      cartPanel.setAttribute("data-open", "");
    } else {
      cartPanel.removeAttribute("data-open");
      void cartPanel.offsetWidth;
      cartPanel.setAttribute("data-open", "");
      cartList?.querySelectorAll(".cart-item").forEach((row, index) => {
        row.removeAttribute("data-in");
        row.style.animationDelay = `${Math.min(index, CART_ROW_STAGGER_LIMIT) * CART_ROW_STAGGER_IN_MILLISECONDS}ms`;
        row.addEventListener("animationend", () => row.removeAttribute("data-in"), { once: true });
        void row.offsetWidth;
        row.setAttribute("data-in", "");
      });
    }
    if (cartClose && document.activeElement === cartClose) {
      cartClose.blur();
    }
    if (pageTipState.host === cartClose) {
      pageTipState.host = null;
      hideTipElement(pageTip);
    }
  }
  function finishClose() {
    if (!cartPanel || cartPanel.hidden) {
      return;
    }
    cartPanel.hidden = true;
    cartPanel.removeAttribute("data-open");
    cartPanel.removeAttribute("data-closing");
    syncCheckoutFieldMirrors();
    cartEdge.dataset.tip = copy.text.cartLabel;
    cartEdge.setAttribute("aria-label", copy.text.cartLabel);
    setPageScroll(false);
    cartToggle?.focus({ preventScroll: true });
  }
  function closeCart(afterClose = () => {}) {
    if (!cartPanel || cartPanel.hidden) {
      afterClose();
      return;
    }
    const token = state.cartCloseToken + 1;
    state.cartCloseToken = token;
    if (prefersReduce()) {
      finishClose();
      afterClose();
      return;
    }
    cartPanel.removeAttribute("data-open");
    cartPanel.setAttribute("data-closing", "");
    const dialog = cartPanel.querySelector(".cart-dialog");
    let hasSettled = false;
    const done = () => {
      if (hasSettled || token !== state.cartCloseToken) {
        return;
      }
      hasSettled = true;
      finishClose();
      afterClose();
    };
    const onEnd = (event) => {
      if (event.target !== dialog || event.propertyName !== "transform") {
        return;
      }
      dialog.removeEventListener("transitionend", onEnd);
      done();
    };
    dialog?.addEventListener("transitionend", onEnd);
    window.setTimeout(done, CART_CLOSE_FALLBACK_IN_MILLISECONDS);
  }
  return { closeCart, hidePageTip, openCart, pageTip, pageTipState, syncCartEdgeVisibility };
}

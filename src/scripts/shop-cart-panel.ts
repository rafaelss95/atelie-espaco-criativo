import type { Shop } from '#shop/shop-state.ts';
import { syncCheckoutFields } from '#shop/shop-checkout.ts';
import {
  closestPart,
  findPart,
  findParts,
  prefersReducedMotion,
  restartAnimation,
} from '#shop/shop-elements.ts';
import { hidePageTooltip } from '#shop/shop-tooltips.ts';
import { copy } from '#source/copy.ts';

const CART_CLOSE_FALLBACK_IN_MILLISECONDS = 700;
const CART_ROW_STAGGER_IN_MILLISECONDS = 45;
const CART_ROW_STAGGER_ROW_COUNT = 6;
const NARROW_SCREEN_QUERY = '(max-width: 45rem)';

export function closeCart(shop: Shop, afterClose: () => void = () => undefined): void {
  const { cartPanel } = shop.elements;
  if (cartPanel.hidden) {
    afterClose();
    return;
  }
  shop.state.cartCloseNumber += 1;
  const closeNumber = shop.state.cartCloseNumber;
  const finish = (): void => {
    if (closeNumber !== shop.state.cartCloseNumber || cartPanel.hidden) {
      return;
    }
    finishClose(shop);
    afterClose();
  };
  if (prefersReducedMotion()) {
    finish();
    return;
  }
  cartPanel.removeAttribute('data-open');
  cartPanel.toggleAttribute('data-closing', true);
  const dialog = findPart('cart-dialog', HTMLElement, cartPanel);
  dialog?.addEventListener(
    'transitionend',
    (event) => {
      if (event.target === dialog && event.propertyName === 'transform') {
        finish();
      }
    },
    { signal: shop.signal },
  );
  globalThis.setTimeout(finish, CART_CLOSE_FALLBACK_IN_MILLISECONDS);
}

export function openCart(shop: Shop): void {
  const { cartClose, cartEdge, cartPanel } = shop.elements;
  const header = findPart('header', HTMLElement);
  const offset = Math.round(header?.getBoundingClientRect().height ?? 0);
  document.documentElement.style.setProperty('--header-offset', `${String(offset)}px`);
  shop.state.cartCloseNumber += 1;
  lockPageScroll(shop, true);
  cartPanel.hidden = false;
  cartPanel.removeAttribute('data-closing');
  cartEdge.dataset.tooltip = copy.text.closeButton;
  cartEdge.setAttribute('aria-label', copy.text.closeCartAriaLabel);
  if (prefersReducedMotion()) {
    cartPanel.toggleAttribute('data-open', true);
  } else {
    restartAnimation(cartPanel, 'data-open');
    staggerCartRows(shop);
  }
  if (document.activeElement === cartClose) {
    cartClose.blur();
  }
  if (shop.state.tooltipHost === cartClose) {
    hidePageTooltip(shop);
  }
}

export function startCartPanel(shop: Shop): void {
  const { cartClose, cartEdge, cartPanel, cartToggle } = shop.elements;
  const { signal } = shop;
  const toggleCart = (): void => {
    hidePageTooltip(shop);
    if (cartPanel.hidden) {
      openCart(shop);
      return;
    }
    closeCart(shop);
  };
  cartEdge.addEventListener(
    'click',
    (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggleCart();
    },
    { signal },
  );
  cartToggle.addEventListener('click', toggleCart, { signal });
  cartClose.addEventListener('click', toggleCart, { signal });
  findPart('cart-backdrop', HTMLButtonElement)?.addEventListener('click', () => closeCart(shop), {
    signal,
  });
  startCartDismissal(shop);
  syncCartEdgeVisibility(shop);
}

export function syncCartEdgeVisibility(shop: Shop): void {
  shop.elements.cartEdge.hidden = globalThis.matchMedia(NARROW_SCREEN_QUERY).matches;
}

function finishClose(shop: Shop): void {
  const { cartEdge, cartPanel, cartToggle } = shop.elements;
  cartPanel.hidden = true;
  cartPanel.removeAttribute('data-open');
  cartPanel.removeAttribute('data-closing');
  syncCheckoutFields(shop);
  cartEdge.dataset.tooltip = copy.text.cartLabel;
  cartEdge.setAttribute('aria-label', copy.text.cartLabel);
  lockPageScroll(shop, false);
  cartToggle.focus({ preventScroll: true });
}

function lockPageScroll(shop: Shop, isLocked: boolean): void {
  const root = document.documentElement;
  if (root.hasAttribute('data-cart-lock') === isLocked) {
    return;
  }
  root.toggleAttribute('data-cart-lock', isLocked);
  const main = document.querySelector('main');
  if (main == null) {
    return;
  }
  if (isLocked) {
    shop.state.lockedScrollTop = main.scrollTop;
    main.style.overflow = 'hidden';
    return;
  }
  main.style.overflow = '';
  main.scrollTop = shop.state.lockedScrollTop;
}

function staggerCartRows(shop: Shop): void {
  for (const [index, row] of findParts(
    'cart-item',
    HTMLElement,
    shop.elements.cartList,
  ).entries()) {
    row.style.animationDelay = `${String(
      Math.min(index, CART_ROW_STAGGER_ROW_COUNT) * CART_ROW_STAGGER_IN_MILLISECONDS,
    )}ms`;
    row.addEventListener('animationend', () => row.removeAttribute('data-in'), { once: true });
    restartAnimation(row, 'data-in');
  }
}

function startCartDismissal(shop: Shop): void {
  const { cartToggle } = shop.elements;
  const { signal } = shop;
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape') {
        closeCart(shop);
      }
    },
    { signal },
  );
  findPart('header', HTMLElement)?.addEventListener(
    'click',
    (event) => {
      const target = event.target;
      if (
        !(target instanceof Element) ||
        cartToggle.contains(target) ||
        target.closest('[data-scroll]') != null
      ) {
        return;
      }
      closeCart(shop);
    },
    { signal },
  );
  document.addEventListener(
    'wheel',
    (event) => {
      const isLocked = document.documentElement.hasAttribute('data-cart-lock');
      if (isLocked && closestPart(event.target, 'cart-scroll', HTMLElement) == null) {
        event.preventDefault();
      }
    },
    { passive: false, signal },
  );
}

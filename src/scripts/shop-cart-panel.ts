import type { Shop } from '#shop/shop-state.ts';
import { syncCartOpeners } from '#shop/shop-cart-view.ts';
import { syncCheckoutFields } from '#shop/shop-checkout.ts';
import {
  closestPart,
  findPart,
  findParts,
  prefersReducedMotion,
  restartAnimation,
  isHidden,
} from '#shop/shop-elements.ts';
import { hidePageTooltip } from '#shop/shop-tooltips.ts';
import { copy } from '#source/copy.ts';

const CART_CLOSE_FALLBACK_IN_MILLISECONDS = 700;
const CART_ROW_STAGGER_IN_MILLISECONDS = 45;
const DELAYED_ROW_MAXIMUM_COUNT = 6;

export function closeCart(shop: Shop, afterClose: () => void = () => {}): void {
  const { state } = shop;
  const { cartPanel } = shop.elements;
  if (isHidden(cartPanel)) {
    afterClose();
    return;
  }
  state.cartCloseNumber += 1;
  const closeNumber = state.cartCloseNumber;
  const finish = (): void => {
    if (closeNumber !== state.cartCloseNumber || isHidden(cartPanel)) {
      return;
    }
    finishClose(shop);
    afterClose();
  };
  if (prefersReducedMotion()) {
    finish();
    return;
  }
  delete cartPanel.dataset.open;
  cartPanel.toggleAttribute('data-closing', true);
  alignSlides(shop);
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
  const { state } = shop;
  const { cartClose, cartEdge, cartPanel } = shop.elements;
  const header = findPart('header', HTMLElement);
  const offset = Math.round(header?.getBoundingClientRect().height ?? 0);
  document.documentElement.style.setProperty('--header-offset', `${String(offset)}px`);
  state.cartCloseNumber += 1;
  lockPageScroll(shop, true);
  cartPanel.hidden = false;
  delete cartPanel.dataset.closing;
  cartEdge.dataset.tooltip = copy.text.closeButton;
  cartEdge.setAttribute('aria-label', copy.text.closeCartAriaLabel);
  if (prefersReducedMotion()) {
    cartPanel.toggleAttribute('data-open', true);
  } else {
    restartAnimation(cartPanel, 'data-open');
    alignSlides(shop);
    staggerCartRows(shop);
  }
  if (document.activeElement === cartClose) {
    cartClose.blur();
  }
  if (state.tooltipHost === cartClose) {
    hidePageTooltip(shop);
  }
}

export function startCartPanel(shop: Shop): void {
  const { cartClose, cartEdge, cartPanel, cartToggle } = shop.elements;
  const { signal } = shop;
  const toggleCart = (): void => {
    hidePageTooltip(shop);
    if (isHidden(cartPanel)) {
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
  findPart('cart-backdrop', HTMLButtonElement)?.addEventListener(
    'click',
    () => {
      closeCart(shop);
    },
    { signal },
  );
  startCartDismissal(shop);
  syncCartOpeners(shop);
}

function alignSlides({ elements }: Shop): void {
  const { cartEdge, cartPanel } = elements;
  const startTime = document.timeline.currentTime;
  const animations = [cartEdge, findPart('cart-dialog', HTMLElement, cartPanel)].flatMap(
    (element) => element?.getAnimations() ?? [],
  );
  for (const animation of animations) {
    if (!(animation instanceof CSSTransition) || animation.transitionProperty !== 'transform') {
      continue;
    }
    animation.startTime = startTime;
  }
}

function finishClose(shop: Shop): void {
  const { cartEdge, cartPanel, cartToggle } = shop.elements;
  cartPanel.hidden = true;
  delete cartPanel.dataset.open;
  delete cartPanel.dataset.closing;
  syncCheckoutFields(shop);
  cartEdge.dataset.tooltip = copy.text.cartLabel;
  cartEdge.setAttribute('aria-label', copy.text.cartLabel);
  lockPageScroll(shop, false);
  cartToggle.focus({ preventScroll: true });
}

function lockPageScroll(shop: Shop, isLocked: boolean): void {
  const { state } = shop;
  const root = document.documentElement;
  if (Object.hasOwn(root.dataset, 'cartLock') === isLocked) {
    return;
  }
  root.toggleAttribute('data-cart-lock', isLocked);
  const main = document.querySelector('main');
  if (main == null) {
    return;
  }
  if (isLocked) {
    state.lockedScrollTop = main.scrollTop;
    main.style.overflow = 'hidden';
    return;
  }
  main.style.overflow = '';
  main.scrollTop = state.lockedScrollTop;
}

function staggerCartRows(shop: Shop): void {
  for (const [index, row] of findParts(
    'cart-item',
    HTMLElement,
    shop.elements.cartList,
  ).entries()) {
    row.style.animationDelay = `${String(
      Math.min(index, DELAYED_ROW_MAXIMUM_COUNT) * CART_ROW_STAGGER_IN_MILLISECONDS,
    )}ms`;
    row.addEventListener(
      'animationend',
      () => {
        delete row.dataset.in;
      },
      { once: true },
    );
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
      const isLocked = Object.hasOwn(document.documentElement.dataset, 'cartLock');
      if (isLocked && closestPart(event.target, 'cart-scroll', HTMLElement) == null) {
        event.preventDefault();
      }
    },
    { passive: false, signal },
  );
}

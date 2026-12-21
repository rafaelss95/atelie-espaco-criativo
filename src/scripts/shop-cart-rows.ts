import type { CartItem, Shop } from '#shop/shop-state.ts';
import { saveCart, storeCart } from '#shop/shop-cart-store.ts';
import { closestPart, prefersReducedMotion } from '#shop/shop-elements.ts';
import { CartChangeKind } from '#shop/shop-state.ts';
import { PackStep, steppedPackQuantity } from '#source/packs.ts';

const ROW_LEAVE_FALLBACK_IN_MILLISECONDS = 420;
const rowLeaveStyle = {
  borderColor: 'transparent',
  height: '0px',
  marginBottom: '-0.75rem',
  opacity: '0',
  paddingBottom: '0px',
  paddingTop: '0px',
  transform: 'translateX(1.125rem)',
};
const ROW_LEAVE_TRANSITION =
  'height 0.32s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.22s ease, transform 0.32s cubic-bezier(0.16, 1, 0.3, 1), padding 0.32s ease, margin 0.32s ease';

const changeKindByStep = {
  [PackStep.DOWN]: CartChangeKind.DOWN,
  [PackStep.UP]: CartChangeKind.UP,
} satisfies Record<PackStep, CartChangeKind>;

enum CartRowAction {
  DECREASE = 'decrease',
  INCREASE = 'increase',
  REMOVE = 'remove',
}

export function startCartRows(shop: Shop): void {
  const { cartClear, cartList } = shop.elements;
  const { signal } = shop;
  cartList.addEventListener(
    'click',
    (event) => {
      clickCartList(shop, event);
    },
    { signal },
  );
  cartClear.addEventListener(
    'click',
    () => {
      if (shop.state.cart.length === 0) {
        return;
      }
      shop.state.cart.splice(0);
      saveCart(shop);
    },
    { signal },
  );
}

function clickCartList(shop: Shop, event: MouseEvent): void {
  const row = closestPart(event.target, 'cart-item', HTMLLIElement);
  const item = shop.state.cart[Number(row?.dataset.index)];
  if (row == null || item == null) {
    return;
  }
  const button = event.target instanceof Element ? event.target.closest('button') : null;
  if (button == null) {
    if (item.page.length > 0) {
      location.href = item.page;
    }
    return;
  }
  const action = Object.values(CartRowAction).find((name) => name === button.dataset.action);
  if (action != null) {
    runRowAction(shop, row, action);
  }
}

function runRowAction(shop: Shop, row: HTMLLIElement, action: CartRowAction): void {
  const item = shop.state.cart[Number(row.dataset.index)];
  if (item == null) {
    return;
  }
  switch (action) {
    case CartRowAction.DECREASE:
      stepPack(shop, row, item, PackStep.DOWN);
      break;
    case CartRowAction.INCREASE:
      stepPack(shop, row, item, PackStep.UP);
      break;
    case CartRowAction.REMOVE:
      removeRow(shop, row);
      break;
  }
}

function removeRow(shop: Shop, row: HTMLLIElement): void {
  const { style } = row;
  const { cartList } = shop.elements;
  shop.state.cart.splice(Number(row.dataset.index), 1);
  storeCart(shop);
  if (prefersReducedMotion()) {
    saveCart(shop);
    return;
  }
  style.boxSizing = 'border-box';
  style.height = `${String(row.offsetHeight)}px`;
  style.overflow = 'hidden';
  style.transition = ROW_LEAVE_TRANSITION;
  cartList.style.pointerEvents = 'none';
  let hasSettled = false;
  const settle = (): void => {
    if (hasSettled) {
      return;
    }
    hasSettled = true;
    cartList.style.pointerEvents = '';
    saveCart(shop);
  };
  requestAnimationFrame(() => {
    row.toggleAttribute('data-leaving', true);
    Object.assign(style, rowLeaveStyle);
  });
  row.addEventListener('transitionend', (event) => {
    if (event.target === row && event.propertyName === 'height') {
      settle();
    }
  });
  globalThis.setTimeout(settle, ROW_LEAVE_FALLBACK_IN_MILLISECONDS);
}

function stepPack(shop: Shop, row: HTMLLIElement, item: CartItem, step: PackStep): void {
  const index = Number(row.dataset.index);
  const quantity = steppedPackQuantity(item.units, step);
  if (quantity == null) {
    switch (step) {
      case PackStep.DOWN:
        removeRow(shop, row);
        break;
      case PackStep.UP:
        break;
    }
    return;
  }
  Object.assign(item, { units: String(quantity) });
  saveCart(shop, { index, kind: changeKindByStep[step] });
}

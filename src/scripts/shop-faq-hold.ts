import type { Shop } from '#shop/shop-state.ts';
import { findPart } from '#shop/shop-elements.ts';

const ROOM_IN_PIXELS = 12;
const latestHolds = new WeakMap<Shop, symbol>();

export function holdPage(
  shop: Shop,
  question: HTMLElement,
  items: ReadonlyArray<HTMLElement>,
): (() => void) | null {
  const layout = findPart('faq-layout', HTMLElement);
  const main = document.querySelector('main');
  if (layout == null || main == null) {
    return null;
  }
  const { state } = shop;
  const hold = Symbol('faq');
  const top = question.getBoundingClientRect().top;
  latestHolds.set(shop, hold);
  state.isFaqMoving = true;
  state.isFooterHeld = true;
  layout.style.minHeight = `${String(layout.offsetHeight)}px`;
  const follow = (): void => {
    if (latestHolds.get(shop) !== hold || shop.signal.aborted) {
      return;
    }
    const drift = question.getBoundingClientRect().top - restingTop(question, main, top);
    scrollInstantly(main, main.scrollTop + drift);
    if (items.some((item) => isResizing(item))) {
      requestAnimationFrame(follow);
      return;
    }
    trimSpace(main, layout);
    afterNextFrame(() => {
      if (latestHolds.get(shop) === hold) {
        state.isFaqMoving = false;
      }
    });
  };
  return follow;
}

export function releaseSpaceOnScroll({ signal, state }: Shop): void {
  const layout = findPart('faq-layout', HTMLElement);
  const main = document.querySelector('main');
  main?.addEventListener(
    'scroll',
    () => {
      if (layout != null && !state.isFaqMoving && layout.style.minHeight.length > 0) {
        trimSpace(main, layout);
      }
    },
    { passive: true, signal },
  );
}

function afterNextFrame(run: () => void): void {
  requestAnimationFrame(() => {
    requestAnimationFrame(run);
  });
}

function isResizing(item: HTMLElement): boolean {
  return item
    .getAnimations()
    .some(
      (animation) => !(animation instanceof CSSTransition) && animation.playState === 'running',
    );
}

function lowestVisiblePlace(main: HTMLElement): number {
  const { bottom } = main.getBoundingClientRect();
  const toTop = findPart('to-top', HTMLElement);
  const buttonTop = toTop?.getBoundingClientRect().top ?? 0;
  return (buttonTop > 0 ? Math.min(bottom, buttonTop) : bottom) - ROOM_IN_PIXELS;
}

function restingTop(question: HTMLElement, main: HTMLElement, top: number): number {
  if (question.closest('[data-expanded]') == null) {
    return top;
  }
  const height = question.closest('details')?.offsetHeight ?? 0;
  const highest = main.getBoundingClientRect().top + ROOM_IN_PIXELS;
  const hidden = Math.max(0, top + height - lowestVisiblePlace(main));
  return Math.max(Math.min(top, highest), top - hidden);
}

function scrollInstantly(main: HTMLElement, top: number): void {
  if (Math.abs(main.scrollTop - top) >= 1) {
    main.scrollTo({ behavior: 'instant', top });
  }
}

function trimSpace(main: HTMLElement, layout: HTMLElement): void {
  const { scrollTop } = main;
  const { style } = layout;
  style.minHeight = '';
  const missing = scrollTop - (main.scrollHeight - main.clientHeight);
  if (missing > 0) {
    style.minHeight = `${String(layout.offsetHeight + missing)}px`;
    scrollInstantly(main, scrollTop);
  }
}

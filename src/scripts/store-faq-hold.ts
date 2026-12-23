import type { Store } from '#store/store-state.ts';
import { findPart } from '#store/store-elements.ts';
import {
  findStillSide,
  heightForSide,
  pinSide,
  reserveForSide,
  unpinSide,
} from '#store/store-faq-side.ts';

const ROOM_IN_PIXELS = 12;
const latestHolds = new WeakMap<Store, symbol>();

export function holdPage(
  store: Store,
  question: HTMLElement,
  items: ReadonlyArray<HTMLElement>,
): (() => void) | null {
  const layout = findPart('faq-layout', HTMLElement);
  const main = document.querySelector('main');
  if (layout == null || main == null) {
    return null;
  }
  const { state } = store;
  const hold = Symbol('faq');
  const side = findStillSide();
  const startTop = question.getBoundingClientRect().top;
  latestHolds.set(store, hold);
  state.isFaqMoving = true;
  state.isFooterHeld = true;
  layout.style.minHeight = `${String(layout.offsetHeight)}px`;
  if (side != null) {
    pinSide(side, main);
  }
  const follow = (): void => {
    if (latestHolds.get(store) !== hold || store.signal.aborted) {
      return;
    }
    const { top } = question.getBoundingClientRect();
    const drift =
      top - (side == null ? restingTop(question, main, startTop) : shownTop(question, main, top));
    if (side != null) {
      reserveForSide(side, layout, main, drift);
    }
    scrollInstantly(main, main.scrollTop + drift);
    if (items.some((item) => isResizing(item))) {
      requestAnimationFrame(follow);
      return;
    }
    trimSpace(main, layout);
    afterNextFrame(() => {
      if (latestHolds.get(store) === hold) {
        state.isFaqMoving = false;
      }
    });
  };
  return follow;
}

export function releaseSpaceOnScroll({ signal, state }: Store): void {
  const layout = findPart('faq-layout', HTMLElement);
  const main = document.querySelector('main');
  let scrollTop = main?.scrollTop ?? 0;
  main?.addEventListener(
    'scroll',
    () => {
      const distance = main.scrollTop - scrollTop;
      ({ scrollTop } = main);
      if (layout == null || state.isFaqMoving) {
        return;
      }
      unpinSide(layout, distance);
      if (layout.style.minHeight.length > 0) {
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

function hiddenHeight(question: HTMLElement, main: HTMLElement, top: number): number {
  const height = question.closest('details')?.offsetHeight ?? 0;
  return Math.max(0, top + height - lowestVisiblePlace(main));
}

function highestPlace(main: HTMLElement): number {
  return main.getBoundingClientRect().top + ROOM_IN_PIXELS;
}

function restingTop(question: HTMLElement, main: HTMLElement, top: number): number {
  if (question.closest('[data-expanded]') == null) {
    return top;
  }
  return Math.max(Math.min(top, highestPlace(main)), top - hiddenHeight(question, main, top));
}

function scrollInstantly(main: HTMLElement, top: number): void {
  if (Math.abs(main.scrollTop - top) >= 1) {
    main.scrollTo({ behavior: 'instant', top });
  }
}

function shownTop(question: HTMLElement, main: HTMLElement, top: number): number {
  if (question.closest('[data-expanded]') == null) {
    return top;
  }
  return Math.max(highestPlace(main), top - hiddenHeight(question, main, top));
}

function trimSpace(main: HTMLElement, layout: HTMLElement): void {
  const { scrollTop } = main;
  const { style } = layout;
  const sideHeight = heightForSide(layout);
  style.minHeight = '';
  const missing = Math.max(0, scrollTop - (main.scrollHeight - main.clientHeight));
  const height = Math.max(layout.offsetHeight + missing, sideHeight);
  if (height > layout.offsetHeight) {
    style.minHeight = `${String(height)}px`;
    scrollInstantly(main, scrollTop);
  }
}

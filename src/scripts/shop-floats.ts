import type { Shop } from '#shop/shop-state.ts';
import { syncCartOpeners } from '#shop/shop-cart-view.ts';
import {
  findPart,
  findParts,
  isHidden,
  pixelLength,
  restartAnimation,
} from '#shop/shop-elements.ts';

const BACK_TO_TOP_THRESHOLD_IN_PIXELS = 480;
const FALLBACK_FLOAT_HEIGHT_IN_PIXELS = 72;
const FALLBACK_ROOT_FONT_SIZE_IN_PIXELS = 16;
const FOOTER_REVEAL_DISTANCE_IN_PIXELS = 1;
const FOOTER_SCROLL_GAP_IN_PIXELS = 72;
const SCROLL_END_TOLERANCE_IN_PIXELS = 1;
const SCROLL_TAIL_GAP_IN_PIXELS = 8;

export function startFloats(shop: Shop): void {
  const { state } = shop;
  const { signal } = shop;
  const main = document.querySelector('main');
  const toTop = findPart('to-top', HTMLElement);
  let isFooterShown = false;
  const place = (): void => {
    isFooterShown = placeFloats(shop, isFooterShown);
  };
  const syncToTop = (): void => {
    if (toTop != null) {
      toTop.hidden = main == null || main.scrollTop <= BACK_TO_TOP_THRESHOLD_IN_PIXELS;
    }
    place();
  };
  main?.addEventListener('scroll', syncToTop, { passive: true, signal });
  main?.addEventListener(
    'scrollend',
    () => {
      state.isHeaderNavigationScrolling = false;
    },
    { passive: true, signal },
  );
  globalThis.addEventListener('resize', place, { signal });
  watchContentSize(shop, main, place);
  showPresses(signal);
  toTop?.addEventListener(
    'click',
    (event) => {
      event.preventDefault();
      main?.scrollTo({ top: 0 });
    },
    { signal },
  );
  syncToTop();
}

function placeFloats(shop: Shop, isFooterAlreadyShown: boolean): boolean {
  const root = document.documentElement;
  const header = findPart('header', HTMLElement);
  const footer = findPart('footer', HTMLElement);
  const main = document.querySelector('main');
  root.style.setProperty('--header-height', `${String(header?.offsetHeight ?? 0)}px`);
  syncFloatHeight();
  syncCartOpeners(shop);
  if (footer == null || main == null) {
    root.style.setProperty('--float-lift', '0rem');
    return isFooterAlreadyShown;
  }
  const footerHeight = footer.offsetHeight;
  root.style.setProperty(
    '--scroll-tail-adjust',
    remLength(footerHeight + FOOTER_SCROLL_GAP_IN_PIXELS),
  );
  let isShown = footerShown(main, isFooterAlreadyShown, footerHeight);
  footer.toggleAttribute('data-in', isShown);
  root.style.setProperty('--float-lift', remLength(isShown ? footerHeight : 0));
  const maximumScroll = Math.max(0, main.scrollHeight - main.clientHeight);
  const isAtEnd = maximumScroll - main.scrollTop <= FOOTER_REVEAL_DISTANCE_IN_PIXELS;
  if (isAtEnd && !shop.state.isHeaderNavigationScrolling) {
    main.scrollTop = Math.max(main.scrollTop, maximumScroll);
    isShown = true;
    footer.toggleAttribute('data-in', true);
    root.style.setProperty('--float-lift', remLength(footerHeight));
  }
  main.toggleAttribute(
    'data-scroll-end',
    main.scrollTop >= maximumScroll - SCROLL_END_TOLERANCE_IN_PIXELS,
  );
  return isShown;
}

function footerShown(main: HTMLElement, isAlreadyShown: boolean, footerHeight: number): boolean {
  const maximumScroll = Math.max(0, main.scrollHeight - main.clientHeight);
  const distance = maximumScroll - main.scrollTop;
  if (
    maximumScroll <= FOOTER_REVEAL_DISTANCE_IN_PIXELS ||
    distance <= FOOTER_REVEAL_DISTANCE_IN_PIXELS
  ) {
    return true;
  }
  return isAlreadyShown && distance <= footerHeight;
}

function remLength(pixels: number): string {
  const rootFontSize = pixelLength(getComputedStyle(document.documentElement).fontSize);
  const size = rootFontSize > 0 ? rootFontSize : FALLBACK_ROOT_FONT_SIZE_IN_PIXELS;
  return `${String(pixels / size)}rem`;
}

function showPresses(signal: AbortSignal): void {
  for (const pill of findParts('floating-pill', HTMLElement)) {
    const button = pill.parentElement;
    button?.addEventListener(
      'click',
      () => {
        restartAnimation(button, 'data-pressed');
      },
      { signal },
    );
  }
}

function syncFloatHeight(): void {
  let floatHeight = 0;
  for (const float of [
    findParts('float-navigation', HTMLElement),
    findParts('to-top', HTMLElement),
  ].flat()) {
    const style = getComputedStyle(float);
    const isShown = !isHidden(float) && style.display !== 'none' && style.visibility !== 'hidden';
    if (isShown) {
      floatHeight = Math.max(floatHeight, float.offsetHeight);
    }
  }
  const tail =
    (floatHeight > 0 ? floatHeight : FALLBACK_FLOAT_HEIGHT_IN_PIXELS) + SCROLL_TAIL_GAP_IN_PIXELS;
  document.documentElement.style.setProperty('--float-chrome-height', remLength(tail));
}

function watchContentSize(
  { elements, signal }: Shop,
  main: HTMLElement | null,
  place: () => void,
): void {
  const contentObserver = new ResizeObserver(() => {
    const isCartOpen = Object.hasOwn(document.documentElement.dataset, 'cartLock');
    if (!isCartOpen) {
      place();
    }
  });
  const sections = [
    [elements.cartPanel],
    findParts('footer', HTMLElement),
    [...(main?.children ?? [])],
  ].flat();
  for (const section of sections) {
    contentObserver.observe(section);
    signal.addEventListener(
      'abort',
      () => {
        contentObserver.unobserve(section);
      },
      { once: true },
    );
  }
}

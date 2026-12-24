import type { Page } from '#scripts/state';
import { findPart, findParts, pixelLength, restartAnimation } from '#scripts/elements';

const BACK_TO_TOP_THRESHOLD_IN_PIXELS = 480;
const FALLBACK_ROOT_FONT_SIZE_IN_PIXELS = 16;
const FOOTER_LEAVE_DISTANCE_IN_PIXELS = 16;
const FOOTER_SCROLL_GAP_IN_PIXELS = 72;
const SCROLL_END_TOLERANCE_IN_PIXELS = 1;

export function startFloats(page: Page): void {
  const { state } = page;
  const { signal } = page;
  const main = document.querySelector('main');
  const toTop = findPart('to-top', HTMLElement);
  let isFooterShown = false;
  const place = (): void => {
    isFooterShown = placeFloats(page, isFooterShown);
  };
  const syncToTop = (): void => {
    if (toTop != null) {
      toTop.hidden = main == null || main.scrollTop <= BACK_TO_TOP_THRESHOLD_IN_PIXELS;
    }
    if (!state.isFaqMoving) {
      state.isFooterHeld = false;
      place();
    }
  };
  main?.addEventListener('scroll', syncToTop, { passive: true, signal });
  globalThis.addEventListener('resize', place, { signal });
  watchContentSize(page, main, place);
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

function heightOf(name: string): number {
  return findPart(name, HTMLElement)?.offsetHeight ?? 0;
}

function placeFloats(page: Page, isFooterAlreadyShown: boolean): boolean {
  const root = document.documentElement;
  const footer = findPart('footer', HTMLElement);
  const main = document.querySelector('main');
  const headerHeight = heightOf('header');
  const footerHeight = heightOf('footer');
  const rootFontSize = pixelLength(getComputedStyle(root).fontSize);
  root.style.setProperty('--header-height', `${String(headerHeight)}px`);
  if (footer == null || main == null) {
    root.style.setProperty('--float-lift', '0rem');
    return isFooterAlreadyShown;
  }
  root.style.setProperty('--footer-room', remLength(footerHeight, rootFontSize));
  root.style.setProperty(
    '--scroll-tail-adjust',
    remLength(footerHeight + FOOTER_SCROLL_GAP_IN_PIXELS, rootFontSize),
  );
  if (page.state.isFooterHeld) {
    return isFooterAlreadyShown;
  }
  const distance = main.scrollHeight - main.clientHeight - main.scrollTop;
  const isAtEnd = distance <= SCROLL_END_TOLERANCE_IN_PIXELS;
  const isShown = isAtEnd || (isFooterAlreadyShown && distance <= FOOTER_LEAVE_DISTANCE_IN_PIXELS);
  footer.toggleAttribute('data-in', isShown);
  root.style.setProperty('--float-lift', remLength(isShown ? footerHeight : 0, rootFontSize));
  main.toggleAttribute('data-scroll-end', isAtEnd);
  return isShown;
}

function remLength(pixels: number, rootFontSize: number): string {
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

function watchContentSize({ signal }: Page, main: HTMLElement | null, place: () => void): void {
  const contentObserver = new ResizeObserver(place);
  const sections = [findParts('footer', HTMLElement), [...(main?.children ?? [])]];
  for (const section of sections.flat()) {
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

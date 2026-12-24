import type { Page } from '#scripts/state';
import { findPart, findParts, pixelLength, restartAnimation } from '#scripts/elements';

const BACK_TO_TOP_THRESHOLD_IN_PIXELS = 480;
const FALLBACK_ROOT_FONT_SIZE_IN_PIXELS = 16;
const FOOTER_REVEAL_DISTANCE_IN_PIXELS = 1;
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
  main?.addEventListener(
    'scrollend',
    () => {
      state.isHeaderNavigationScrolling = false;
    },
    { passive: true, signal },
  );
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

function placeFloats(page: Page, isFooterAlreadyShown: boolean): boolean {
  const root = document.documentElement;
  const header = findPart('header', HTMLElement);
  const footer = findPart('footer', HTMLElement);
  const main = document.querySelector('main');
  root.style.setProperty('--header-height', `${String(header?.offsetHeight ?? 0)}px`);
  if (footer == null || main == null) {
    root.style.setProperty('--float-lift', '0rem');
    return isFooterAlreadyShown;
  }
  const footerHeight = footer.offsetHeight;
  root.style.setProperty(
    '--scroll-tail-adjust',
    remLength(footerHeight + FOOTER_SCROLL_GAP_IN_PIXELS),
  );
  if (page.state.isFooterHeld) {
    return isFooterAlreadyShown;
  }
  const room = footerRoom(main, footerHeight);
  root.style.setProperty('--footer-room', remLength(room));
  let isShown = footerShown(main, isFooterAlreadyShown, footerHeight - room);
  footer.toggleAttribute('data-in', isShown);
  root.style.setProperty('--float-lift', remLength(isShown ? footerHeight : 0));
  const maximumScroll = Math.max(0, main.scrollHeight - main.clientHeight);
  const isAtEnd = maximumScroll - main.scrollTop <= FOOTER_REVEAL_DISTANCE_IN_PIXELS;
  if (room === 0 && isAtEnd && !page.state.isHeaderNavigationScrolling) {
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

function footerRoom(main: HTMLElement, footerHeight: number): number {
  const content = main.lastElementChild;
  if (!(content instanceof HTMLElement)) {
    return 0;
  }
  const { innerHeight } = globalThis;
  const end = main.offsetTop + content.offsetTop + content.offsetHeight;
  const fitsOnlyWithoutFooter = end <= innerHeight && end + footerHeight > innerHeight;
  return fitsOnlyWithoutFooter ? footerHeight : 0;
}

function footerShown(main: HTMLElement, isAlreadyShown: boolean, liftHeight: number): boolean {
  const maximumScroll = Math.max(0, main.scrollHeight - main.clientHeight);
  const distance = maximumScroll - main.scrollTop;
  if (
    maximumScroll <= FOOTER_REVEAL_DISTANCE_IN_PIXELS ||
    distance <= FOOTER_REVEAL_DISTANCE_IN_PIXELS
  ) {
    return true;
  }
  return isAlreadyShown && distance <= liftHeight;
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

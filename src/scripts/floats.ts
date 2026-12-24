import type { Page } from '#scripts/state';
import { findPart, findParts, restartAnimation } from '#scripts/elements';

const BACK_TO_TOP_THRESHOLD_IN_PIXELS = 480;
const FOOTER_LEAVE_DISTANCE_IN_PIXELS = 16;
const FOOTER_SCROLL_GAP_IN_PIXELS = 72;
const SCROLL_END_TOLERANCE_IN_PIXELS = 1;

export function startFloats(page: Page): void {
  const { signal, state } = page;
  const main = document.querySelector('main');
  const toTop = findPart('to-top', HTMLElement);
  const place = (): void => {
    placeFloats(page);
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
    () => {
      main?.scrollTo({ top: 0 });
    },
    { signal },
  );
  syncToTop();
}

function placeFloats({ state }: Page): void {
  const root = document.documentElement;
  const header = findPart('header', HTMLElement);
  const footer = findPart('footer', HTMLElement);
  const main = document.querySelector('main');
  root.style.setProperty('--header-height', `${String(header?.offsetHeight ?? 0)}px`);
  if (footer == null || main == null) {
    return;
  }
  const footerHeight = footer.offsetHeight;
  root.style.setProperty('--footer-room', `${String(footerHeight)}px`);
  root.style.setProperty(
    '--scroll-tail-adjust',
    `${String(footerHeight + FOOTER_SCROLL_GAP_IN_PIXELS)}px`,
  );
  if (state.isFooterHeld) {
    return;
  }
  const distance = main.scrollHeight - main.clientHeight - main.scrollTop;
  const isAtEnd = distance <= SCROLL_END_TOLERANCE_IN_PIXELS;
  const isNearEnd = distance <= FOOTER_LEAVE_DISTANCE_IN_PIXELS;
  const isShown = isAtEnd || (isNearEnd && Object.hasOwn(footer.dataset, 'in'));
  footer.toggleAttribute('data-in', isShown);
  root.style.setProperty('--float-lift', `${String(isShown ? footerHeight : 0)}px`);
  main.toggleAttribute('data-scroll-end', isAtEnd);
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
    signal.addEventListener('abort', () => {
      contentObserver.unobserve(section);
    });
  }
}

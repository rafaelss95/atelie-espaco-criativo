import type { Page } from '#scripts/state.ts';
import { findPart, partSelector, prefersReducedMotion } from '#scripts/elements.ts';
import { isReturningHome } from '#scripts/return.ts';
import { readStored, StorageKind, writeStored } from '#scripts/storage.ts';

const HASH_SIGN_PATTERN = /^#/u;
const LONG_HASH_RETRY_IN_MILLISECONDS = 150;
const SHORT_HASH_RETRY_IN_MILLISECONDS = 50;
const SCROLL_ANCHOR_GAP_IN_PIXELS = 16;
const SCROLL_SPY_SLACK_IN_PIXELS = 4;
const SCROLL_TARGET_STORAGE_KEY = 'scroll-target';
const START_PART = 'start';

export function startNavigation(page: Page): void {
  const { signal } = page;
  const menuToggle = findPart('menu-toggle', HTMLButtonElement);
  menuToggle?.addEventListener(
    'click',
    () => {
      setMenu(menuToggle.ariaExpanded !== 'true');
    },
    { signal },
  );
  document.addEventListener(
    'click',
    (event) => {
      if (shouldCloseMenu(event.target)) {
        setMenu(false);
      }
      scrollToLinkedPart(page, event);
    },
    { signal },
  );
  const pendingPart = readStored(StorageKind.SESSION, SCROLL_TARGET_STORAGE_KEY);
  if (pendingPart != null) {
    writeStored(StorageKind.SESSION, SCROLL_TARGET_STORAGE_KEY, null);
    document.querySelector(partSelector(pendingPart))?.scrollIntoView();
  }
  updateScrollSpy();
  if (!isReturningHome()) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollToHash(signal);
      });
    });
  }
  globalThis.addEventListener(
    'hashchange',
    ({ newURL, oldURL }) => {
      if (new URL(newURL).pathname === new URL(oldURL).pathname) {
        scrollToHash(signal);
      }
    },
    { signal },
  );
  document
    .querySelector('main')
    ?.addEventListener('scroll', updateScrollSpy, { passive: true, signal });
  globalThis.addEventListener('resize', updateScrollSpy, { passive: true, signal });
}

function scrollMainToPart(name: string, behavior: ScrollBehavior): boolean {
  const target = document.querySelector(partSelector(name));
  const main = document.querySelector('main');
  if (target == null || main == null || !main.contains(target)) {
    return false;
  }
  const headerHeight = findPart('header', HTMLElement)?.offsetHeight ?? 0;
  const top =
    main.scrollTop +
    target.getBoundingClientRect().top -
    headerHeight -
    SCROLL_ANCHOR_GAP_IN_PIXELS;
  main.scrollTo({ behavior: prefersReducedMotion() ? 'auto' : behavior, top: Math.max(0, top) });
  return true;
}

function scrollToHash(signal: AbortSignal): void {
  const name = decodeURIComponent(location.hash.replace(HASH_SIGN_PATTERN, ''));
  const isLinked = spyLinks().some((link) => link.dataset.scroll === name);
  if (signal.aborted || !isLinked || document.querySelector(partSelector(name)) == null) {
    return;
  }
  for (const delay of [0, SHORT_HASH_RETRY_IN_MILLISECONDS, LONG_HASH_RETRY_IN_MILLISECONDS]) {
    globalThis.setTimeout(() => {
      if (!signal.aborted) {
        scrollMainToPart(name, 'auto');
        updateScrollSpy();
      }
    }, delay);
  }
}

function scrollToLinkedPart(page: Page, event: MouseEvent): void {
  const { state } = page;
  const link =
    event.target instanceof Element ? event.target.closest<HTMLElement>('[data-scroll]') : null;
  const name = link?.dataset.scroll ?? '';
  if (link == null || link.dataset.part === 'to-top' || name.length === 0) {
    return;
  }
  const target = document.querySelector(partSelector(name));
  if (target == null || document.querySelector('main')?.contains(target) !== true) {
    writeStored(StorageKind.SESSION, SCROLL_TARGET_STORAGE_KEY, name);
    return;
  }
  event.preventDefault();
  state.isHeaderNavigationScrolling = true;
  scrollMainToPart(name, 'smooth');
  requestAnimationFrame(updateScrollSpy);
}

function setMenu(isOpen: boolean): void {
  const menuToggle = findPart('menu-toggle', HTMLButtonElement);
  const navigation = findPart('site-navigation', HTMLElement);
  const { closeLabel = '', openLabel = '' } = navigation?.dataset ?? {};
  menuToggle?.setAttribute('aria-expanded', String(isOpen));
  menuToggle?.setAttribute('aria-label', isOpen ? closeLabel : openLabel);
  navigation?.toggleAttribute('data-open', isOpen);
}

function shouldCloseMenu(target: EventTarget | null): boolean {
  if (
    !(target instanceof Element) ||
    findPart('menu-toggle', HTMLButtonElement)?.contains(target) === true
  ) {
    return false;
  }
  return (
    findPart('site-navigation', HTMLElement)?.contains(target) !== true ||
    target.closest('a') != null
  );
}

function spyLinks(): HTMLAnchorElement[] {
  const navigation = findPart('site-navigation', HTMLElement);
  return [...(navigation?.querySelectorAll<HTMLAnchorElement>('a[data-scroll]') ?? [])];
}

function currentSection(header: HTMLElement | null): HTMLElement | null {
  const marker =
    (header?.offsetHeight ?? 0) + SCROLL_ANCHOR_GAP_IN_PIXELS + SCROLL_SPY_SLACK_IN_PIXELS;
  const sections = spyLinks().flatMap((link) => {
    const section = document.querySelector<HTMLElement>(partSelector(link.dataset.scroll ?? ''));
    return section == null ? [] : [section];
  });
  const lastSection = sections.at(-1);
  if (lastSection != null && isNearEnd()) {
    return lastSection;
  }
  const reached = sections
    .filter((section) => section.getBoundingClientRect().top <= marker)
    .toSorted((one, other) => one.getBoundingClientRect().top - other.getBoundingClientRect().top)
    .at(-1);
  return reached ?? findPart(START_PART, HTMLElement);
}

function isNearEnd(): boolean {
  const main = document.querySelector('main');
  const footerHeight = findPart('footer', HTMLElement)?.offsetHeight ?? 0;
  return main != null && main.scrollTop + main.clientHeight >= main.scrollHeight - footerHeight;
}

function updateScrollSpy(): void {
  const header = findPart('header', HTMLElement);
  const currentPart = currentSection(header)?.dataset.part;
  for (const link of spyLinks()) {
    const isActive = currentPart != null && link.dataset.scroll === currentPart;
    link.toggleAttribute('data-active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'true');
    } else {
      link.removeAttribute('aria-current');
    }
  }
  const brand = header == null ? null : findPart('brand', HTMLAnchorElement, header);
  brand?.toggleAttribute('data-active', currentPart === START_PART);
}

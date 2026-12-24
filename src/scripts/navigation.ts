import type { Page } from '#scripts/state';
import { findPart, partSelector } from '#scripts/elements';
import { isReturningHome } from '#scripts/return';

const HASH_SIGN_PATTERN = /^#/u;
const LONG_HASH_RETRY_IN_MILLISECONDS = 150;
const SHORT_HASH_RETRY_IN_MILLISECONDS = 50;
const SCROLL_ANCHOR_GAP_IN_PIXELS = 16;
const SCROLL_SPY_SLACK_IN_PIXELS = 4;

export function startNavigation({ signal }: Page): void {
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
      scrollToLinkedPart(event);
    },
    { signal },
  );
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

function scrollMainToPart(name: string): boolean {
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
  main.scrollTo({ top: Math.max(0, top) });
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
        scrollMainToPart(name);
        updateScrollSpy();
      }
    }, delay);
  }
}

function scrollToLinkedPart(event: MouseEvent): void {
  const link =
    event.target instanceof Element ? event.target.closest<HTMLElement>('[data-scroll]') : null;
  if (link != null && scrollMainToPart(link.dataset.scroll ?? '')) {
    event.preventDefault();
    requestAnimationFrame(updateScrollSpy);
  }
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

function currentSection(): HTMLElement | null {
  const headerHeight = findPart('header', HTMLElement)?.offsetHeight ?? 0;
  const marker = headerHeight + SCROLL_ANCHOR_GAP_IN_PIXELS + SCROLL_SPY_SLACK_IN_PIXELS;
  const sections = spyLinks().flatMap((link) => {
    const section = document.querySelector<HTMLElement>(partSelector(link.dataset.scroll ?? ''));
    return section == null ? [] : [section];
  });
  const reached = isNearEnd()
    ? sections.at(-1)
    : sections.findLast((section) => section.getBoundingClientRect().top <= marker);
  return reached ?? null;
}

function isNearEnd(): boolean {
  const main = document.querySelector('main');
  const footerHeight = findPart('footer', HTMLElement)?.offsetHeight ?? 0;
  return main != null && main.scrollTop + main.clientHeight >= main.scrollHeight - footerHeight;
}

function updateScrollSpy(): void {
  const currentPart = currentSection()?.dataset.part;
  for (const link of spyLinks()) {
    const isActive = link.dataset.scroll === currentPart;
    link.toggleAttribute('data-active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'true');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

import type { Shop } from '#shop/shop-state.ts';
import { closeCart } from '#shop/shop-cart-panel.ts';
import { findPart, partSelector, prefersReducedMotion } from '#shop/shop-elements.ts';
import { readStored, StorageKind, writeStored } from '#shop/shop-storage.ts';
import { copy } from '#source/copy.ts';

const HASH_RETRY_DELAYS_IN_MILLISECONDS = [0, 50, 150] as const;
const SCROLL_ANCHOR_GAP_IN_PIXELS = 16;
const SCROLL_END_SLACK_IN_PIXELS = 8;
const SCROLL_SPY_SLACK_IN_PIXELS = 4;
const SCROLL_TARGET_STORAGE_KEY = 'scroll-target';
const START_PART = 'start';

export function startNavigation(shop: Shop): void {
  const { signal } = shop;
  const menuToggle = findPart('menu-toggle', HTMLButtonElement);
  menuToggle?.addEventListener('click', () => setMenu(menuToggle.ariaExpanded !== 'true'), {
    signal,
  });
  document.addEventListener(
    'click',
    (event) => {
      if (shouldCloseMenu(event.target)) {
        setMenu(false);
      }
      scrollToLinkedPart(shop, event);
    },
    { signal },
  );
  const pendingPart = readStored(StorageKind.SESSION, SCROLL_TARGET_STORAGE_KEY);
  if (pendingPart != null) {
    writeStored(StorageKind.SESSION, SCROLL_TARGET_STORAGE_KEY, null);
    document.querySelector(partSelector(pendingPart))?.scrollIntoView();
  }
  updateScrollSpy();
  requestAnimationFrame(() => {
    requestAnimationFrame(() => scrollToHash());
  });
  globalThis.addEventListener('hashchange', scrollToHash, { signal });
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

function scrollToHash(): void {
  const name = decodeURIComponent(location.hash.replace(/^#/u, ''));
  const isLinked = spyLinks().some((link) => link.dataset.scroll === name);
  if (name.length === 0 || !isLinked) {
    return;
  }
  for (const delay of HASH_RETRY_DELAYS_IN_MILLISECONDS) {
    globalThis.setTimeout(() => {
      scrollMainToPart(name, 'auto');
      updateScrollSpy();
    }, delay);
  }
}

function scrollToLinkedPart(shop: Shop, event: MouseEvent): void {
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
  closeCart(shop, () => {
    shop.state.isHeaderNavigationScrolling = true;
    scrollMainToPart(name, 'smooth');
    requestAnimationFrame(updateScrollSpy);
  });
}

function setMenu(isOpen: boolean): void {
  const menuToggle = findPart('menu-toggle', HTMLButtonElement);
  menuToggle?.setAttribute('aria-expanded', String(isOpen));
  menuToggle?.setAttribute(
    'aria-label',
    isOpen ? copy.text.closeMenuAriaLabel : copy.text.openMenuAriaLabel,
  );
  findPart('site-navigation', HTMLElement)?.toggleAttribute('data-open', isOpen);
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

function spyLinks(): Array<HTMLAnchorElement> {
  const navigation = findPart('site-navigation', HTMLElement);
  return [...(navigation?.querySelectorAll<HTMLAnchorElement>('a[data-scroll]') ?? [])];
}

function updateScrollSpy(): void {
  const header = findPart('header', HTMLElement);
  const marker =
    (header?.offsetHeight ?? 0) + SCROLL_ANCHOR_GAP_IN_PIXELS + SCROLL_SPY_SLACK_IN_PIXELS;
  const links = spyLinks();
  const sections = links.flatMap((link) => {
    const section = document.querySelector<HTMLElement>(partSelector(link.dataset.scroll ?? ''));
    return section == null ? [] : [section];
  });
  let current = sections
    .filter((section) => section.getBoundingClientRect().top <= marker)
    .toSorted((one, other) => one.getBoundingClientRect().top - other.getBoundingClientRect().top)
    .at(-1);
  const main = document.querySelector('main');
  const isNearEnd =
    main != null &&
    main.scrollTop + main.clientHeight >= main.scrollHeight - SCROLL_END_SLACK_IN_PIXELS;
  current ??= isNearEnd ? sections.at(-1) : (findPart(START_PART, HTMLElement) ?? undefined);
  for (const link of links) {
    const isActive = current != null && link.dataset.scroll === current.dataset.part;
    link.toggleAttribute('data-active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'true');
    } else {
      link.removeAttribute('aria-current');
    }
  }
  const brand = header == null ? null : findPart('brand', HTMLAnchorElement, header);
  brand?.toggleAttribute('data-active', current?.dataset.part === START_PART);
}

import type { Store } from '#store/store-state.ts';
import { prefersReducedMotion } from '#store/store-elements.ts';

const REVEAL_ROOT_MARGIN = '0px 0px -8% 0px';
const REVEAL_STEP_IN_MILLISECONDS = 90;
const REVEAL_STEP_LIMIT_IN_MILLISECONDS = 450;

export function startReveal(store: Store): void {
  const sections = findAll('[data-animate]:not([data-reveal-item])');
  const items = findAll('[data-reveal-item]');
  if (prefersReducedMotion() || !('IntersectionObserver' in globalThis)) {
    for (const section of sections) {
      section.toggleAttribute('data-visible', true);
    }
    for (const item of items) {
      item.toggleAttribute('data-in', true);
    }
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      const shown = shownElements(entries);
      for (const element of shown) {
        observer.unobserve(element);
      }
      revealElements(shown);
    },
    { rootMargin: REVEAL_ROOT_MARGIN, threshold: 0.12 },
  );
  const elements = [sections, items].flat();
  for (const element of elements) {
    observer.observe(element);
  }
  store.signal.addEventListener('abort', () => {
    for (const element of elements) {
      observer.unobserve(element);
    }
  });
}

function findAll(selector: string): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>(selector)];
}

function revealElements(elements: ReadonlyArray<HTMLElement>): void {
  let order = 0;
  for (const element of elements) {
    if (!Object.hasOwn(element.dataset, 'revealItem')) {
      element.toggleAttribute('data-visible', true);
      continue;
    }
    const delay = Math.min(order * REVEAL_STEP_IN_MILLISECONDS, REVEAL_STEP_LIMIT_IN_MILLISECONDS);
    order += 1;
    element.style.setProperty('--reveal-delay', `${String(delay)}ms`);
    element.toggleAttribute('data-in', true);
  }
}

function shownElements(
  entries: ReadonlyArray<IntersectionObserverEntry>,
): ReadonlyArray<HTMLElement> {
  return entries
    .filter((entry) => entry.isIntersecting)
    .toSorted(
      (one, other) =>
        one.boundingClientRect.top - other.boundingClientRect.top ||
        one.boundingClientRect.left - other.boundingClientRect.left,
    )
    .flatMap(({ target }) => (target instanceof HTMLElement ? [target] : []));
}

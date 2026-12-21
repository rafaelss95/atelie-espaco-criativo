import type { Shop } from '#shop/shop-state.ts';
import { prefersReducedMotion } from '#shop/shop-elements.ts';

const PROCESS_STEP_STAGGER_IN_MILLISECONDS = 140;
const REVEAL_ROOT_MARGIN = '0px 0px -8% 0px';
const REVEAL_STEP_IN_MILLISECONDS = 90;
const REVEAL_STEP_LIMIT_IN_MILLISECONDS = 450;
const STACK_DIRECTION = 'stack';

export function startReveal(shop: Shop): void {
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
  let stackOrder = 0;
  const observer = new IntersectionObserver(
    (entries) => {
      const shown = shownElements(entries);
      for (const element of shown) {
        observer.unobserve(element);
      }
      stackOrder += revealElements(shown, stackOrder);
    },
    { rootMargin: REVEAL_ROOT_MARGIN, threshold: 0.12 },
  );
  const elements = [sections, items].flat();
  for (const element of elements) {
    observer.observe(element);
  }
  shop.signal.addEventListener('abort', () => {
    for (const element of elements) {
      observer.unobserve(element);
    }
  });
}

function findAll(selector: string): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>(selector)];
}

function revealElements(elements: ReadonlyArray<HTMLElement>, firstStackOrder: number): number {
  let order = 0;
  let stackCount = 0;
  for (const element of elements) {
    if (!Object.hasOwn(element.dataset, 'revealItem')) {
      element.toggleAttribute('data-visible', true);
      continue;
    }
    const isStack = element.dataset.animate === STACK_DIRECTION;
    const delay = isStack
      ? (firstStackOrder + stackCount) * PROCESS_STEP_STAGGER_IN_MILLISECONDS
      : Math.min(order * REVEAL_STEP_IN_MILLISECONDS, REVEAL_STEP_LIMIT_IN_MILLISECONDS);
    stackCount += isStack ? 1 : 0;
    order += isStack ? 0 : 1;
    element.style.setProperty('--reveal-delay', `${String(delay)}ms`);
    element.toggleAttribute('data-in', true);
  }
  return stackCount;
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

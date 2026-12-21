import type { Shop } from '#shop/shop-state.ts';
import { prefersReducedMotion } from '#shop/shop-elements.ts';

const PROCESS_STEP_STAGGER_IN_MILLISECONDS = 140;
const REVEAL_ROOT_MARGIN = '0px 0px -8% 0px';
const REVEAL_STEP_IN_MILLISECONDS = 90;
const REVEAL_STEP_LIMIT_IN_MILLISECONDS = 450;
const REVEAL_VISIBLE_RATIO = 0.12;
const STACK_DIRECTION = 'stack';

export function startReveal(shop: Shop): void {
  const sections = [
    ...document.querySelectorAll<HTMLElement>('[data-animate]:not([data-reveal-item])'),
  ];
  const items = [...document.querySelectorAll<HTMLElement>('[data-reveal-item]')];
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
      const shown = entries
        .filter((entry) => entry.isIntersecting)
        .toSorted(
          (one, other) =>
            one.boundingClientRect.top - other.boundingClientRect.top ||
            one.boundingClientRect.left - other.boundingClientRect.left,
        );
      let order = 0;
      for (const entry of shown) {
        const element = entry.target;
        if (!(element instanceof HTMLElement)) {
          continue;
        }
        observer.unobserve(element);
        if (!element.hasAttribute('data-reveal-item')) {
          element.toggleAttribute('data-visible', true);
          continue;
        }
        const isStack = element.dataset.animate === STACK_DIRECTION;
        const delay = isStack
          ? stackOrder * PROCESS_STEP_STAGGER_IN_MILLISECONDS
          : Math.min(order * REVEAL_STEP_IN_MILLISECONDS, REVEAL_STEP_LIMIT_IN_MILLISECONDS);
        stackOrder += isStack ? 1 : 0;
        order += isStack ? 0 : 1;
        element.style.setProperty('--reveal-delay', `${String(delay)}ms`);
        element.toggleAttribute('data-in', true);
      }
    },
    { rootMargin: REVEAL_ROOT_MARGIN, threshold: REVEAL_VISIBLE_RATIO },
  );
  for (const element of [sections, items].flat()) {
    observer.observe(element);
  }
  shop.signal.addEventListener('abort', () => observer.disconnect());
}

import type { Page } from '#scripts/state';

const REVEAL_ROOT_MARGIN = '0px 0px -8% 0px';
const REVEAL_STEP_IN_MILLISECONDS = 90;
const REVEAL_STEP_LIMIT_IN_MILLISECONDS = 450;

export function startReveal({ signal }: Page): void {
  const elements = document.querySelectorAll('[data-reveal-item], [data-shine]');
  const observer = new IntersectionObserver(
    (entries) => {
      const shown = shownElements(entries);
      for (const element of shown) {
        observer.unobserve(element);
        element.toggleAttribute('data-visible', Object.hasOwn(element.dataset, 'shine'));
      }
      const items = shown.filter(({ dataset }) => Object.hasOwn(dataset, 'revealItem'));
      for (const [index, item] of items.entries()) {
        const delay = Math.min(
          index * REVEAL_STEP_IN_MILLISECONDS,
          REVEAL_STEP_LIMIT_IN_MILLISECONDS,
        );
        item.style.setProperty('--reveal-delay', `${String(delay)}ms`);
        item.toggleAttribute('data-in', true);
      }
    },
    { rootMargin: REVEAL_ROOT_MARGIN, threshold: 0.12 },
  );
  for (const element of elements) {
    observer.observe(element);
  }
  signal.addEventListener('abort', () => {
    for (const element of elements) {
      observer.unobserve(element);
    }
  });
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

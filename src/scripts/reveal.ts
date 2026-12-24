import type { Page } from '#scripts/state';

const REVEAL_ROOT_MARGIN = '0px 0px -8% 0px';
const REVEAL_STEP_IN_MILLISECONDS = 90;
const REVEAL_STEP_LIMIT_IN_MILLISECONDS = 450;

export function startReveal({ signal }: Page): void {
  const items = document.querySelectorAll('[data-reveal-item]');
  const observer = new IntersectionObserver(
    (entries) => {
      for (const [index, item] of shownItems(entries).entries()) {
        observer.unobserve(item);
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
  for (const item of items) {
    observer.observe(item);
  }
  signal.addEventListener('abort', () => {
    for (const item of items) {
      observer.unobserve(item);
    }
  });
}

function shownItems(entries: ReadonlyArray<IntersectionObserverEntry>): ReadonlyArray<HTMLElement> {
  return entries
    .filter((entry) => entry.isIntersecting)
    .toSorted(
      (one, other) =>
        one.boundingClientRect.top - other.boundingClientRect.top ||
        one.boundingClientRect.left - other.boundingClientRect.left,
    )
    .flatMap(({ target }) => (target instanceof HTMLElement ? [target] : []));
}

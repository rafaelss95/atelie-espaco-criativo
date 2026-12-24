import type { Page } from '#scripts/state';
import { findPart } from '#scripts/elements';

const FORM_REACHED_MARGIN = '0px 0px -50% 0px';

export function startOrderBar({ signal }: Page): void {
  const bar = findPart('order-bar', HTMLElement);
  const form = findPart('label-form', HTMLFormElement);
  if (bar == null || form == null) {
    return;
  }
  const toTop = findPart('to-top', HTMLElement);
  const observer = new IntersectionObserver(
    (entries) => {
      const isShown = entries.at(-1)?.isIntersecting === false;
      bar.toggleAttribute('data-in', isShown);
      toTop?.toggleAttribute('data-covered', isShown);
    },
    { rootMargin: FORM_REACHED_MARGIN },
  );
  observer.observe(form);
  findPart('order-bar-button', HTMLElement, bar)?.addEventListener(
    'click',
    () => {
      form.focus({ preventScroll: true });
      form.scrollIntoView({ block: 'start' });
    },
    { signal },
  );
  signal.addEventListener('abort', () => {
    observer.unobserve(form);
  });
}

import type { Page } from '#scripts/state';
import { findPart } from '#scripts/elements';

const FORM_REACHED_MARGIN = '0px 0px -50% 0px';

export function startOrderBar({ signal }: Page): void {
  const bar = findPart('order-bar', HTMLElement);
  const form = findPart('label-form', HTMLFormElement);
  if (bar == null || form == null) {
    return;
  }
  const root = document.documentElement;
  const backToTop = findPart('back-to-top', HTMLElement);
  const keepRoom = (): void => {
    const heightInPixels = bar.dataset.in == null ? 0 : bar.offsetHeight;
    root.style.setProperty('--order-bar-height', `${String(heightInPixels)}px`);
  };
  const formObserver = new IntersectionObserver(
    (entries) => {
      const isShown = entries.at(-1)?.isIntersecting === false;
      bar.toggleAttribute('data-in', isShown);
      backToTop?.toggleAttribute('data-covered', isShown);
      keepRoom();
    },
    { rootMargin: FORM_REACHED_MARGIN },
  );
  const sizeObserver = new ResizeObserver(keepRoom);
  formObserver.observe(form);
  sizeObserver.observe(bar, { box: 'border-box' });
  signal.addEventListener('abort', () => {
    formObserver.unobserve(form);
    sizeObserver.unobserve(bar);
  });
}

import type { Page } from '#scripts/state';
import { findPart } from '#scripts/elements';
import { watchWriting } from '#scripts/writing';

const BUTTON_IN_SIGHT_RATIO = 0.9;

export function startOrderBar({ signal }: Page): void {
  const bar = findPart('order-bar', HTMLElement);
  const button = findPart('label-order-link', HTMLElement);
  const form = findPart('label-form', HTMLFormElement);
  if (bar == null || button == null || form == null) {
    return;
  }
  const root = document.documentElement;
  const backToTop = findPart('back-to-top', HTMLElement);
  let isButtonInSight = true;
  let isWriting = false;
  const keepRoom = (): void => {
    const heightInPixels = bar.dataset.in == null ? 0 : bar.offsetHeight;
    root.style.setProperty('--order-bar-height', `${String(heightInPixels)}px`);
  };
  const update = (): void => {
    bar.toggleAttribute('data-in', !isButtonInSight && !isWriting);
    backToTop?.toggleAttribute('data-covered', !isButtonInSight);
    keepRoom();
  };
  const buttonObserver = new IntersectionObserver(
    (entries) => {
      isButtonInSight = (entries.at(-1)?.intersectionRatio ?? 0) >= BUTTON_IN_SIGHT_RATIO;
      update();
    },
    { threshold: BUTTON_IN_SIGHT_RATIO },
  );
  const sizeObserver = new ResizeObserver(keepRoom);
  buttonObserver.observe(button);
  sizeObserver.observe(bar, { box: 'border-box' });
  watchWriting({
    form,
    onChange: (isNowWriting) => {
      isWriting = isNowWriting;
      update();
    },
    signal,
  });
  signal.addEventListener('abort', () => {
    buttonObserver.unobserve(button);
    sizeObserver.unobserve(bar);
  });
}

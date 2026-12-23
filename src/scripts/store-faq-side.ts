import { findPart, pixelLength } from '#store/store-elements.ts';

export function findStillSide(): HTMLElement | null {
  const side = findPart('faq-side', HTMLElement);
  return side != null && getComputedStyle(side).position === 'sticky' ? side : null;
}

export function heightForSide(layout: HTMLElement): number {
  const side = findStillSide();
  if (side == null) {
    return 0;
  }
  return side.getBoundingClientRect().bottom - layout.getBoundingClientRect().top;
}

export function pinSide(side: HTMLElement, main: HTMLElement): void {
  const { style } = side;
  const { top } = side.getBoundingClientRect();
  style.top = `${String(top - main.getBoundingClientRect().top)}px`;
}

export function reserveForSide(
  side: HTMLElement,
  layout: HTMLElement,
  main: HTMLElement,
  drift: number,
): void {
  const { style } = layout;
  const pinned = main.getBoundingClientRect().top + pixelLength(side.style.top);
  const nextTop = layout.getBoundingClientRect().top - drift;
  const height = pinned + side.offsetHeight - nextTop;
  if (height > layout.offsetHeight) {
    style.minHeight = `${String(height)}px`;
  }
}

export function unpinSide(layout: HTMLElement, distance: number): void {
  const side = findStillSide();
  if (side == null || side.style.top.length === 0) {
    return;
  }
  const pinned = pixelLength(side.style.top) - Math.max(0, distance);
  side.style.top = '';
  const usual = pixelLength(getComputedStyle(side).top);
  const isAtStart = layout.getBoundingClientRect().top >= side.getBoundingClientRect().top;
  if (pinned > usual && !isAtStart) {
    side.style.top = `${String(pinned)}px`;
  }
}

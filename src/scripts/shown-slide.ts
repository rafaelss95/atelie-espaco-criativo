import { findParts } from '#scripts/elements';

export function shownSlide(place: HTMLElement): HTMLElement | null {
  return findParts('gallery-slide', HTMLElement, place).find(({ inert }) => !inert) ?? null;
}

import type { Shop } from '#shop/shop-state.ts';
import { findPart, prefersReducedMotion } from '#shop/shop-elements.ts';

const CHECKS_PER_SLIDE = 4;
const EDGE_TOLERANCE_IN_PIXELS = 2;
const POINTER_QUERY = '(hover: hover)';
const SLIDE_INTERVAL_IN_MILLISECONDS = 4000;

export function startCarousel(shop: Shop, carousel: HTMLElement): void {
  const { signal } = shop;
  let restedAt = Date.now();
  const rest = (): void => {
    restedAt = Date.now();
  };
  for (const name of ['pointerdown', 'pointermove', 'scroll', 'touchmove', 'wheel']) {
    carousel.addEventListener(name, rest, { passive: true, signal });
  }
  const controls: [string, (carousel: HTMLElement) => void][] = [
    ['next-feedback', slideToNext],
    ['previous-feedback', slideToPrevious],
  ];
  for (const [name, slide] of controls) {
    findPart(name, HTMLButtonElement)?.addEventListener(
      'click',
      () => {
        rest();
        slide(carousel);
      },
      { signal },
    );
  }
  const timer = globalThis.setInterval(() => {
    const isResting = Date.now() - restedAt < SLIDE_INTERVAL_IN_MILLISECONDS;
    if (isResting || prefersReducedMotion() || isHeld(carousel)) {
      return;
    }
    slideToNext(carousel);
  }, SLIDE_INTERVAL_IN_MILLISECONDS / CHECKS_PER_SLIDE);
  signal.addEventListener('abort', () => {
    globalThis.clearInterval(timer);
  });
}

function isHeld(carousel: HTMLElement): boolean {
  const isPointed = globalThis.matchMedia(POINTER_QUERY).matches && carousel.matches(':hover');
  return isPointed || carousel.matches(':focus-visible');
}

function slideTo(carousel: HTMLElement, left: number): void {
  carousel.scrollTo({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', left });
}

function slideToNext(carousel: HTMLElement): void {
  const { clientWidth, scrollLeft, scrollWidth } = carousel;
  const isAtEnd = scrollLeft + clientWidth >= scrollWidth - EDGE_TOLERANCE_IN_PIXELS;
  slideTo(carousel, isAtEnd ? 0 : scrollLeft + slideWidth(carousel));
}

function slideToPrevious(carousel: HTMLElement): void {
  const { scrollLeft, scrollWidth } = carousel;
  const isAtStart = scrollLeft <= EDGE_TOLERANCE_IN_PIXELS;
  slideTo(carousel, isAtStart ? scrollWidth : scrollLeft - slideWidth(carousel));
}

function slideWidth({ children: [first, second] }: HTMLElement): number {
  return (second?.getBoundingClientRect().left ?? 0) - (first?.getBoundingClientRect().left ?? 0);
}

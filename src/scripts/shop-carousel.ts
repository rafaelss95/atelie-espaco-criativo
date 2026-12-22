import type { Shop } from '#shop/shop-state.ts';
import { prefersReducedMotion } from '#shop/shop-elements.ts';

const CHECKS_PER_SLIDE = 4;
const EDGE_TOLERANCE_IN_PIXELS = 2;
const FADE_IN_MILLISECONDS = 400;
const HALF = 0.5;
const POINTER_QUERY = '(hover: hover)';
const REST_IN_MILLISECONDS = 3000;
const SLIDE_IN_MILLISECONDS = 1100;
const touchEvents = ['pointerdown', 'touchstart', 'wheel'];

export function startCarousel(shop: Shop, carousel: HTMLElement): void {
  const { signal } = shop;
  let restedAt = Date.now();
  const rest = (): void => {
    restedAt = Date.now();
  };
  for (const name of [...touchEvents, 'pointermove', 'scroll', 'touchmove']) {
    carousel.addEventListener(name, rest, { passive: true, signal });
  }
  const timer = globalThis.setInterval(() => {
    if (!isOnScreen(carousel)) {
      rest();
      return;
    }
    const isResting = Date.now() - restedAt < REST_IN_MILLISECONDS;
    if (isResting || isHeld(carousel)) {
      return;
    }
    rest();
    showNext(carousel, signal);
  }, REST_IN_MILLISECONDS / CHECKS_PER_SLIDE);
  signal.addEventListener('abort', () => {
    globalThis.clearInterval(timer);
  });
}

function easedProgress(progress: number): number {
  return HALF - Math.cos(Math.PI * progress) * HALF;
}

async function fadeTo(carousel: HTMLElement, left: number): Promise<void> {
  try {
    await carousel.animate(
      { filter: ['opacity(1)', 'opacity(0)'] },
      { duration: FADE_IN_MILLISECONDS, easing: 'ease-in' },
    ).finished;
    carousel.scrollTo({ behavior: 'instant', left });
    await carousel.animate(
      { filter: ['opacity(0)', 'opacity(1)'] },
      { duration: FADE_IN_MILLISECONDS, easing: 'ease-out' },
    ).finished;
  } catch {
    carousel.scrollTo({ behavior: 'instant', left });
  }
}

function isHeld(carousel: HTMLElement): boolean {
  const isPointed = globalThis.matchMedia(POINTER_QUERY).matches && carousel.matches(':hover');
  return isPointed || carousel.matches(':focus-visible');
}

function isOnScreen(carousel: HTMLElement): boolean {
  const { bottom, top } = carousel.getBoundingClientRect();
  return bottom > 0 && top < globalThis.innerHeight;
}

function showNext(carousel: HTMLElement, signal: AbortSignal): void {
  const { clientWidth, scrollLeft, scrollWidth } = carousel;
  const isAtEnd = scrollLeft + clientWidth >= scrollWidth - EDGE_TOLERANCE_IN_PIXELS;
  const left = isAtEnd ? 0 : scrollLeft + slideWidth(carousel);
  if (isAtEnd || prefersReducedMotion()) {
    void fadeTo(carousel, left);
    return;
  }
  slideTo(carousel, left, signal);
}

function slideTo(carousel: HTMLElement, left: number, signal: AbortSignal): void {
  const { scrollLeft: start } = carousel;
  const startedAt = performance.now();
  const touch = new AbortController();
  const stop = (): void => {
    touch.abort();
    carousel.toggleAttribute('data-sliding', false);
  };
  for (const name of touchEvents) {
    carousel.addEventListener(name, stop, { passive: true, signal: touch.signal });
  }
  const step = (): void => {
    if (signal.aborted || touch.signal.aborted) {
      return;
    }
    const progress = Math.min((performance.now() - startedAt) / SLIDE_IN_MILLISECONDS, 1);
    carousel.scrollTo({
      behavior: 'instant',
      left: start + (left - start) * easedProgress(progress),
    });
    if (progress === 1) {
      stop();
      return;
    }
    globalThis.requestAnimationFrame(step);
  };
  carousel.toggleAttribute('data-sliding', true);
  globalThis.requestAnimationFrame(step);
}

function slideWidth({ children: [first, second] }: HTMLElement): number {
  return (second?.getBoundingClientRect().left ?? 0) - (first?.getBoundingClientRect().left ?? 0);
}

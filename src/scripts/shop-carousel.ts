import type { Shop } from '#shop/shop-state.ts';
import { prefersReducedMotion } from '#shop/shop-elements.ts';

const CHECK_IN_MILLISECONDS = 250;
const EDGE_TOLERANCE_IN_PIXELS = 2;
const FADE_IN_MILLISECONDS = 400;
const FIRST_REST_IN_MILLISECONDS = 1000;
const POINTER_QUERY = '(hover: hover)';
const REST_IN_MILLISECONDS = 2200;

export function startCarousel(shop: Shop, carousel: HTMLElement, onPass?: () => void): void {
  const { signal } = shop;
  let isPassing = false;
  let nextAt = Date.now() + REST_IN_MILLISECONDS;
  const rest = (): void => {
    nextAt = Date.now() + REST_IN_MILLISECONDS;
  };
  for (const name of ['pointerdown', 'pointermove', 'scroll', 'touchmove', 'touchstart', 'wheel']) {
    carousel.addEventListener(name, rest, { passive: true, signal });
  }
  const pass = async (): Promise<void> => {
    isPassing = true;
    await showNext(carousel);
    onPass?.();
    isPassing = false;
    rest();
  };
  const timer = globalThis.setInterval(() => {
    if (!isOnScreen(carousel)) {
      nextAt = Date.now() + FIRST_REST_IN_MILLISECONDS;
      return;
    }
    if (isPassing || Date.now() < nextAt || isHeld(carousel)) {
      return;
    }
    void pass();
  }, CHECK_IN_MILLISECONDS);
  signal.addEventListener('abort', () => {
    globalThis.clearInterval(timer);
  });
}

async function animateCards(
  carousel: HTMLElement,
  frames: PropertyIndexedKeyframes,
  options: KeyframeAnimationOptions,
): Promise<Animation[]> {
  const animations = [...carousel.children].map((card) =>
    card.animate(frames, { ...options, fill: 'forwards' }),
  );
  await Promise.allSettled(animations.map(({ finished }) => finished));
  return animations;
}

function isHeld(carousel: HTMLElement): boolean {
  const isPointed = globalThis.matchMedia(POINTER_QUERY).matches && carousel.matches(':hover');
  return isPointed || carousel.matches(':focus-visible, :has(:focus-visible)');
}

function isOnScreen(carousel: HTMLElement): boolean {
  const { bottom, top } = carousel.getBoundingClientRect();
  return bottom > 0 && top < globalThis.innerHeight;
}

function makeRoom(carousel: HTMLElement, width: number): void {
  while (
    carousel.scrollLeft >= width &&
    carousel.scrollLeft + carousel.clientWidth + width >
      carousel.scrollWidth + EDGE_TOLERANCE_IN_PIXELS
  ) {
    const { scrollLeft } = carousel;
    moveFirstToEnd(carousel);
    carousel.scrollTo({ behavior: 'instant', left: scrollLeft - width });
  }
}

function moveFirstToEnd(carousel: HTMLElement): void {
  const { firstElementChild } = carousel;
  if (firstElementChild != null) {
    carousel.append(firstElementChild);
  }
}

async function showNext(carousel: HTMLElement): Promise<void> {
  const width = slideWidth(carousel);
  if (width <= 0 || carousel.scrollWidth <= carousel.clientWidth + EDGE_TOLERANCE_IN_PIXELS) {
    return;
  }
  makeRoom(carousel, width);
  const extra = carousel.scrollLeft % width;
  const isFading = prefersReducedMotion();
  carousel.toggleAttribute('data-sliding', true);
  const animations = await (isFading
    ? animateCards(carousel, { opacity: [1, 0] }, { duration: FADE_IN_MILLISECONDS })
    : animateCards(
        carousel,
        { transform: ['translateX(0)', `translateX(${String(extra - width)}px)`] },
        { duration: 800, easing: 'ease-in-out' },
      ));
  moveFirstToEnd(carousel);
  if (extra > 0) {
    carousel.scrollBy({ behavior: 'instant', left: -extra });
  }
  for (const animation of animations) {
    animation.cancel();
  }
  if (isFading) {
    const shown = await animateCards(
      carousel,
      { opacity: [0, 1] },
      { duration: FADE_IN_MILLISECONDS },
    );
    for (const animation of shown) {
      animation.cancel();
    }
  }
  carousel.toggleAttribute('data-sliding', false);
}

function slideWidth({ children: [first, second] }: HTMLElement): number {
  return (second?.getBoundingClientRect().left ?? 0) - (first?.getBoundingClientRect().left ?? 0);
}

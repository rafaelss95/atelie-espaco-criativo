import type { Shop } from '#shop/shop-state.ts';
import { findPart, findParts, pixelLength, prefersReducedMotion } from '#shop/shop-elements.ts';

const CHECK_IN_MILLISECONDS = 250;
const FIRST_REST_IN_MILLISECONDS = 1000;
const POINTER_QUERY = '(hover: hover)';
const REST_IN_MILLISECONDS = 2200;
const ROUNDS_ASIDE = 10;
const ROUNDS_TO_DRIFT = 5;
const SMALL_SCREEN_QUERY = '(width <= 45rem)';
const TRAIL_IN_PIXELS = 24;

class KitRing {
  private readonly carousel: HTMLElement;
  private readonly kits: ReadonlyArray<HTMLElement>;
  private latestScroll = 0;
  private leadingIndex = 0;

  public constructor(carousel: HTMLElement) {
    this.carousel = carousel;
    this.kits = [...carousel.querySelectorAll<HTMLElement>('[data-position]')];
  }

  public async pass(): Promise<void> {
    const { carousel, step } = this;
    const left = (Math.floor((carousel.scrollLeft + 1) / step) + 1) * step;
    if (!prefersReducedMotion()) {
      carousel.scrollTo({ behavior: 'smooth', left });
      return;
    }
    const options = { duration: 400 };
    await carousel.animate({ opacity: [1, 0] }, options).finished;
    carousel.scrollTo({ behavior: 'instant', left });
    await carousel.animate({ opacity: [0, 1] }, options).finished;
  }

  public recenter(): void {
    const { carousel, kits, leadingIndex, step } = this;
    const offset = carousel.scrollLeft % step;
    const left = (ROUNDS_ASIDE * kits.length + leadingIndex) * step + offset;
    carousel.scrollTo({ behavior: 'instant', left });
    this.place();
  }

  public resize(): void {
    const { carousel, kits, leadingIndex, step } = this;
    const isRing = globalThis.matchMedia(SMALL_SCREEN_QUERY).matches;
    carousel.toggleAttribute('data-ring', isRing);
    if (isRing) {
      const left = (ROUNDS_ASIDE * kits.length + leadingIndex) * step;
      carousel.scrollTo({ behavior: 'instant', left });
      this.place();
      return;
    }
    for (const kit of kits) {
      kit.style.removeProperty('transform');
    }
  }

  public place(): void {
    const { carousel, kits, latestScroll, step } = this;
    if (!Object.hasOwn(carousel.dataset, 'ring')) {
      return;
    }
    const { clientWidth, scrollLeft } = carousel;
    const round = kits.length * step;
    const spare = round - clientWidth - step;
    const behind = scrollLeft < latestScroll ? spare : TRAIL_IN_PIXELS;
    for (const [index, kit] of kits.entries()) {
      const start = ROUNDS_ASIDE * round + index * step;
      const turns = Math.ceil((scrollLeft - behind - step - start) / round);
      kit.style.setProperty('transform', `translateX(${String(turns * round)}px)`);
    }
    this.latestScroll = scrollLeft;
    this.leadingIndex = Math.round(scrollLeft / step) % kits.length;
    this.mark();
  }

  public get isCentered(): boolean {
    const { carousel, kits, step } = this;
    const rounds = carousel.scrollLeft / (kits.length * step);
    return Math.abs(rounds - ROUNDS_ASIDE) < ROUNDS_TO_DRIFT;
  }

  private get step(): number {
    const { carousel, kits } = this;
    const [first] = kits;
    const gap = pixelLength(getComputedStyle(carousel).columnGap);
    return (first?.getBoundingClientRect().width ?? 0) + gap;
  }

  private mark(): void {
    for (const [index, dot] of findParts('kit-dot', HTMLElement).entries()) {
      dot.toggleAttribute('data-current', index === this.leadingIndex);
    }
  }
}

export function startKitCarousel(shop: Shop): void {
  const carousel = findPart('kit-carousel', HTMLElement);
  if (carousel == null) {
    return;
  }
  const { signal } = shop;
  const ring = new KitRing(carousel);
  const observer = new ResizeObserver(() => {
    ring.resize();
  });
  observer.observe(carousel);
  carousel.addEventListener(
    'scroll',
    () => {
      ring.place();
    },
    { passive: true, signal },
  );
  signal.addEventListener('abort', () => {
    observer.unobserve(carousel);
  });
  passOften(ring, carousel, signal);
}

function isHeld(carousel: HTMLElement): boolean {
  const isPointed = globalThis.matchMedia(POINTER_QUERY).matches && carousel.matches(':hover');
  return isPointed || carousel.matches(':focus-visible, :has(:focus-visible)');
}

function isOnScreen(carousel: HTMLElement): boolean {
  const { bottom, top } = carousel.getBoundingClientRect();
  return bottom > 0 && top < globalThis.innerHeight;
}

function passOften(ring: KitRing, carousel: HTMLElement, signal: AbortSignal): void {
  let nextAt = Date.now() + REST_IN_MILLISECONDS;
  const rest = (): void => {
    nextAt = Date.now() + REST_IN_MILLISECONDS;
  };
  for (const name of ['pointerdown', 'pointermove', 'scroll', 'touchmove', 'touchstart', 'wheel']) {
    carousel.addEventListener(name, rest, { passive: true, signal });
  }
  const timer = globalThis.setInterval(() => {
    if (!isOnScreen(carousel)) {
      nextAt = Date.now() + FIRST_REST_IN_MILLISECONDS;
      return;
    }
    if (Date.now() < nextAt || isHeld(carousel) || !Object.hasOwn(carousel.dataset, 'ring')) {
      return;
    }
    if (!ring.isCentered) {
      ring.recenter();
      return;
    }
    rest();
    void ring.pass();
  }, CHECK_IN_MILLISECONDS);
  signal.addEventListener('abort', () => {
    globalThis.clearInterval(timer);
  });
}

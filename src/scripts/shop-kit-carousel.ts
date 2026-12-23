import type { Shop } from '#shop/shop-state.ts';
import { findPart, findParts, pixelLength, prefersReducedMotion } from '#shop/shop-elements.ts';

const CHECK_IN_MILLISECONDS = 250;
const FIRST_REST_IN_MILLISECONDS = 1000;
const POINTER_QUERY = '(hover: hover)';
const REST_IN_MILLISECONDS = 2200;
const ROUNDS_ASIDE = 100;
const ROUNDS_TO_DRIFT = 20;
const SHARE_BEHIND = 0.5;
const SMALL_SCREEN_QUERY = '(width <= 45rem)';

class KitRing {
  private readonly cards: ReadonlyArray<HTMLElement>;
  private readonly carousel: HTMLElement;
  private readonly copies: ReadonlyArray<HTMLElement>;
  private readonly dots: ReadonlyArray<HTMLElement>;
  private readonly kitCount: number;
  private leadingIndex = 0;
  private step = 0;
  private readonly turns = new Map<HTMLElement, number>();

  public constructor(carousel: HTMLElement) {
    const kits = [...carousel.querySelectorAll<HTMLElement>('[data-position]')];
    this.carousel = carousel;
    this.copies = Array.from({ length: 2 }, () => kits.map((kit) => copyOf(kit))).flat();
    this.cards = [kits, this.copies].flat();
    this.dots = findParts('kit-dot', HTMLElement);
    this.kitCount = kits.length;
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
    const { carousel, step } = this;
    this.moveToCenter(carousel.scrollLeft % step);
  }

  public resize(): void {
    const { cards, carousel, copies, turns } = this;
    const isRing = globalThis.matchMedia(SMALL_SCREEN_QUERY).matches;
    carousel.toggleAttribute('data-ring', isRing);
    if (isRing) {
      carousel.append(...copies);
      this.step = this.measureStep();
      this.moveToCenter(0);
      return;
    }
    for (const copy of copies) {
      copy.remove();
    }
    for (const card of cards) {
      card.style.removeProperty('transform');
    }
    turns.clear();
  }

  public place(): void {
    const { cards, carousel, kitCount, step, turns } = this;
    if (!Object.hasOwn(carousel.dataset, 'ring')) {
      return;
    }
    const { clientWidth, scrollLeft } = carousel;
    const ring = cards.length * step;
    const firstPlace = scrollLeft - (ring - clientWidth) * SHARE_BEHIND;
    for (const [index, card] of cards.entries()) {
      const start = (ROUNDS_ASIDE * kitCount + index) * step;
      const turn = Math.ceil((firstPlace - start) / ring);
      if (turns.get(card) !== turn) {
        turns.set(card, turn);
        card.style.setProperty('transform', `translateX(${String(turn * ring)}px)`);
      }
    }
    this.mark(Math.round(scrollLeft / step) % kitCount);
  }

  public get isCentered(): boolean {
    const { carousel, kitCount, step } = this;
    const rounds = carousel.scrollLeft / (kitCount * step);
    return Math.abs(rounds - ROUNDS_ASIDE) < ROUNDS_TO_DRIFT;
  }

  private mark(leadingIndex: number): void {
    if (this.leadingIndex === leadingIndex) {
      return;
    }
    this.leadingIndex = leadingIndex;
    for (const [index, dot] of this.dots.entries()) {
      dot.toggleAttribute('data-current', index === leadingIndex);
    }
  }

  private measureStep(): number {
    const { cards, carousel } = this;
    const [first] = cards;
    const gap = pixelLength(getComputedStyle(carousel).columnGap);
    return (first?.getBoundingClientRect().width ?? 0) + gap;
  }

  private moveToCenter(offset: number): void {
    const { carousel, kitCount, leadingIndex, step } = this;
    const left = (ROUNDS_ASIDE * kitCount + leadingIndex) * step + offset;
    carousel.scrollTo({ behavior: 'instant', left });
    this.place();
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

function copyOf(kit: HTMLElement): HTMLElement {
  const copy = document.importNode(kit, true);
  copy.setAttribute('aria-hidden', 'true');
  delete copy.dataset.position;
  for (const link of copy.querySelectorAll('a')) {
    link.tabIndex = -1;
  }
  for (const picture of copy.querySelectorAll('img')) {
    picture.loading = 'eager';
  }
  return copy;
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
  let isTouched = false;
  const touch = ({ type }: Event): void => {
    isTouched = type === 'touchstart';
    rest();
  };
  for (const name of ['pointerdown', 'pointermove', 'scroll', 'wheel']) {
    carousel.addEventListener(name, rest, { passive: true, signal });
  }
  for (const name of ['touchcancel', 'touchend', 'touchstart']) {
    carousel.addEventListener(name, touch, { passive: true, signal });
  }
  const timer = globalThis.setInterval(() => {
    if (!isOnScreen(carousel)) {
      nextAt = Date.now() + FIRST_REST_IN_MILLISECONDS;
      return;
    }
    if (
      isTouched ||
      Date.now() < nextAt ||
      isHeld(carousel) ||
      !Object.hasOwn(carousel.dataset, 'ring')
    ) {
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

import type { Page } from '#scripts/state';
import { startDrag } from '#scripts/drag';
import { FrameLoop } from '#scripts/frame-loop';
import { Inertia } from '#scripts/inertia';

const CARD_IN_MILLISECONDS = 4500;
const COPIES_PER_CARD = 2;
const POINTER_QUERY = '(hover: hover)';

class Marquee {
  readonly isMouseDraggable = true;
  readonly isRing = true;
  readonly #cardCount: number;
  readonly #frame: HTMLElement;
  #inertia = new Inertia(0);
  #isInHand = false;
  #isOnScreen = false;
  readonly #loop = new FrameLoop();
  #offset = 0;
  #round = 0;
  readonly #track: HTMLElement;

  constructor({ cards, frame, track }: MarqueeParts) {
    this.#cardCount = cards.length;
    this.#frame = frame;
    this.#track = track;
    track.replaceChildren(...cards, ...cards.map((card) => copyOf(card)));
    this.resize();
  }

  coast(speed: number): void {
    this.#inertia = new Inertia(speed);
    this.#isInHand = false;
    this.refresh();
  }

  pass(direction: number): void {
    this.shift(direction * this.#step);
  }

  refresh(): void {
    if (this.#isInHand || !this.#isOnScreen) {
      this.#loop.stop();
      return;
    }
    if (!this.#loop.isRunning) {
      this.#loop.run((elapsed) => this.#advance(elapsed));
    }
  }

  resize(): void {
    const share = this.#round > 0 ? this.#offset / this.#round : 0;
    this.#round = this.#track.offsetWidth / COPIES_PER_CARD;
    this.#place(share * this.#round);
  }

  shift(distance: number): void {
    this.#place(this.#offset + distance);
  }

  show(isOnScreen: boolean): void {
    this.#isOnScreen = isOnScreen;
    this.refresh();
  }

  stop(): void {
    this.#isInHand = true;
    this.#inertia = new Inertia(0);
    this.refresh();
  }

  get isCoasting(): boolean {
    return !this.#inertia.isOver;
  }

  #advance(elapsed: number): boolean {
    const isWaiting = isHeld(this.#frame);
    const distance = isWaiting ? 0 : (elapsed * this.#step) / CARD_IN_MILLISECONDS;
    this.shift(distance + this.#inertia.advance(elapsed));
    return !isWaiting || this.isCoasting;
  }

  #place(offset: number): void {
    const round = this.#round;
    const track = this.#track;
    if (round === 0) {
      return;
    }
    this.#offset = offset - Math.floor(offset / round) * round;
    track.style.setProperty('transform', `translateX(${String(-this.#offset)}px)`);
  }

  get #step(): number {
    return this.#round / this.#cardCount;
  }
}

export function startMarquee({ signal }: Page, parts: MarqueeParts): void {
  const { frame, track } = parts;
  const marquee = new Marquee(parts);
  const visibility = new IntersectionObserver((entries) => {
    marquee.show(entries.at(-1)?.isIntersecting ?? false);
  });
  visibility.observe(frame);
  const size = new ResizeObserver(() => {
    marquee.resize();
  });
  size.observe(track);
  signal.addEventListener('abort', () => {
    visibility.unobserve(frame);
    size.unobserve(track);
    marquee.show(false);
  });
  startDrag(frame, marquee, signal);
  for (const name of ['blur', 'focus', 'pointerenter', 'pointerleave']) {
    frame.addEventListener(name, marquee.refresh.bind(marquee), { signal });
  }
}

function copyOf(card: Element): Node {
  const copy = card.cloneNode(true);
  if (copy instanceof HTMLElement) {
    copy.ariaHidden = 'true';
    copy.inert = true;
  }
  return copy;
}

function isHeld(frame: HTMLElement): boolean {
  const isPointed = matchMedia(POINTER_QUERY).matches && frame.matches(':hover');
  return isPointed || frame.matches(':focus-visible');
}

type MarqueeParts = { cards: ReadonlyArray<Element>; frame: HTMLElement; track: HTMLElement };

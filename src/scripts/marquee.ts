import type { Page } from '#scripts/state';
import { startDrag } from '#scripts/drag';
import { FrameLoop } from '#scripts/frame-loop';
import { Inertia } from '#scripts/inertia';

const CARD_IN_MILLISECONDS = 4500;
const COPIES_PER_CARD = 2;
const POINTER_QUERY = '(hover: hover)';

class Marquee {
  public readonly isMouseDraggable = true;
  public readonly isRing = true;
  private readonly cardCount: number;
  private readonly frame: HTMLElement;
  private inertia = new Inertia(0);
  private isInHand = false;
  private isOnScreen = false;
  private readonly loop = new FrameLoop();
  private offset = 0;
  private round = 0;
  private readonly track: HTMLElement;

  public constructor({ cards, frame, track }: MarqueeParts) {
    this.cardCount = cards.length;
    this.frame = frame;
    this.track = track;
    track.replaceChildren(...cards, ...cards.map((card) => copyOf(card)));
    this.resize();
  }

  public coast(speed: number): void {
    this.inertia = new Inertia(speed);
    this.isInHand = false;
    this.refresh();
  }

  public pass(direction: number): void {
    this.shift(direction * this.step);
  }

  public refresh(): void {
    if (this.isInHand || !this.isOnScreen) {
      this.loop.stop();
      return;
    }
    if (!this.loop.isRunning) {
      this.loop.run((elapsed) => this.advance(elapsed));
    }
  }

  public resize(): void {
    const share = this.round > 0 ? this.offset / this.round : 0;
    this.round = this.track.offsetWidth / COPIES_PER_CARD;
    this.place(share * this.round);
  }

  public shift(distance: number): void {
    this.place(this.offset + distance);
  }

  public show(isOnScreen: boolean): void {
    this.isOnScreen = isOnScreen;
    this.refresh();
  }

  public stop(): void {
    this.isInHand = true;
    this.inertia = new Inertia(0);
    this.refresh();
  }

  public get isCoasting(): boolean {
    return !this.inertia.isOver;
  }

  private advance(elapsed: number): boolean {
    const isWaiting = isHeld(this.frame);
    const distance = isWaiting ? 0 : (elapsed * this.step) / CARD_IN_MILLISECONDS;
    this.shift(distance + this.inertia.advance(elapsed));
    return !isWaiting || this.isCoasting;
  }

  private place(offset: number): void {
    const { round, track } = this;
    if (round === 0) {
      return;
    }
    this.offset = offset - Math.floor(offset / round) * round;
    track.style.setProperty('transform', `translateX(${String(-this.offset)}px)`);
  }

  private get step(): number {
    return this.round / this.cardCount;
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
  const isPointed = globalThis.matchMedia(POINTER_QUERY).matches && frame.matches(':hover');
  return isPointed || frame.matches(':focus-visible');
}

type MarqueeParts = { cards: ReadonlyArray<Element>; frame: HTMLElement; track: HTMLElement };

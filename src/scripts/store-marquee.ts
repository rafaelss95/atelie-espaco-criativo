import type { Store } from '#store/store-state.ts';

const CARD_IN_MILLISECONDS = 4500;
const COPIES_PER_CARD = 2;
const POINTER_QUERY = '(hover: hover)';

class Marquee {
  private readonly animation: Animation;
  private draggedFrom: number | null = null;
  private readonly frame: HTMLElement;
  private isOnScreen = false;
  private readonly round: number;
  private readonly track: HTMLElement;

  public constructor({ cards, frame, track }: MarqueeParts) {
    this.frame = frame;
    this.round = cards.length * CARD_IN_MILLISECONDS;
    this.track = track;
    track.replaceChildren(...cards, ...cards.map((card) => copyOf(card)));
    this.animation = track.animate(
      { transform: ['translateX(0)', 'translateX(-50%)'] },
      { duration: this.round, iterations: Infinity },
    );
  }

  public dragTo(place: number): void {
    if (this.draggedFrom == null) {
      return;
    }
    const share = (COPIES_PER_CARD * (this.draggedFrom - place)) / this.track.offsetWidth;
    this.moveBy(share * this.round);
    this.draggedFrom = place;
  }

  public hold(place: number): void {
    this.draggedFrom = place;
    this.refresh();
  }

  public moveBy(elapsed: number): void {
    const moment = Number(this.animation.currentTime ?? 0) + elapsed;
    this.animation.currentTime = ((moment % this.round) + this.round) % this.round;
  }

  public refresh(): void {
    if (this.isOnScreen && this.draggedFrom == null && !isHeld(this.frame)) {
      this.animation.play();
      return;
    }
    this.animation.pause();
  }

  public release(): void {
    this.draggedFrom = null;
    this.refresh();
  }

  public show(isOnScreen: boolean): void {
    this.isOnScreen = isOnScreen;
    this.refresh();
  }
}

export function startMarquee({ signal }: Store, parts: MarqueeParts): void {
  const { frame } = parts;
  const marquee = new Marquee(parts);
  const steps = new Map([
    ['ArrowLeft', -CARD_IN_MILLISECONDS],
    ['ArrowRight', CARD_IN_MILLISECONDS],
  ]);
  const observer = new IntersectionObserver((entries) => {
    marquee.show(entries.at(-1)?.isIntersecting ?? false);
  });
  observer.observe(frame);
  frame.addEventListener(
    'pointerdown',
    ({ clientX, pointerId }) => {
      frame.setPointerCapture(pointerId);
      marquee.hold(clientX);
    },
    { signal },
  );
  frame.addEventListener(
    'pointermove',
    ({ clientX }) => {
      marquee.dragTo(clientX);
    },
    { signal },
  );
  frame.addEventListener(
    'keydown',
    ({ key }) => {
      marquee.moveBy(steps.get(key) ?? 0);
    },
    { signal },
  );
  for (const name of ['pointercancel', 'pointerup']) {
    frame.addEventListener(name, marquee.release.bind(marquee), { signal });
  }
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

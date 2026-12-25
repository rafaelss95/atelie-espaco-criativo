import type { Grip, Hold } from '#source/desk-view';

const DRAG_START_IN_PIXELS = 6;

export class DeskDrag {
  #hasMoved = false;
  #hold: Hold | null = null;
  readonly #zoom: MovedZoom;

  constructor(zoom: MovedZoom) {
    this.#zoom = zoom;
  }

  follow(grip: Grip): boolean {
    if (this.#hold == null || (grip.distance === 0 && this.#isResting(this.#hold, grip))) {
      return false;
    }
    if (!this.#hasMoved) {
      this.#hasMoved = true;
      this.take(grip);
    }
    this.#zoom.move(this.#hold, grip);
    return true;
  }

  isMoving(): boolean {
    return this.#hasMoved;
  }

  release(): void {
    if (this.#hold == null) {
      return;
    }
    this.#hold = null;
    this.#hasMoved = false;
    this.#zoom.settle();
  }

  retake(grip: Grip): void {
    if (this.#hold != null) {
      this.take(grip);
    }
  }

  take(grip: Grip): void {
    this.#hold = this.#zoom.hold(grip);
  }

  #isResting({ grip }: Hold, { left, top }: Grip): boolean {
    const distance = Math.hypot(left - grip.left, top - grip.top);
    return this.#zoom.isWhole() || (!this.#hasMoved && distance < DRAG_START_IN_PIXELS);
  }
}

export type MovedZoom = {
  hold: (grip: Grip) => Hold;
  isWhole: () => boolean;
  move: (hold: Hold, grip: Grip) => void;
  settle: () => void;
};

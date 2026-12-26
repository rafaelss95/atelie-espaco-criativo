const GROWTH = 1.5;
const PASS_IN_MILLISECONDS = 250;
const REST_IN_MILLISECONDS = 150;
const START_IN_PIXELS = 4;

export class WheelPush {
  #size = 0;
  #startedAt = Number.NEGATIVE_INFINITY;
  #time = Number.NEGATIVE_INFINITY;

  isNew(distance: number, time: number): boolean {
    const size = Math.abs(distance);
    if (size < START_IN_PIXELS) {
      return false;
    }
    const isRested = time - this.#time > REST_IN_MILLISECONDS;
    const isStronger = size > this.#size * GROWTH && time - this.#startedAt > PASS_IN_MILLISECONDS;
    this.#size = size;
    this.#time = time;
    if (isRested || isStronger) {
      this.#startedAt = time;
    }
    return isRested || isStronger;
  }
}

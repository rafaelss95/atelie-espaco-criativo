import { FrameLoop } from '#scripts/frame-loop';

const HALF = 0.5;

export class Tweens {
  readonly #draw: (elapsed: number) => void;
  readonly #loop = new FrameLoop();
  readonly #running = new Set<Tween>();
  readonly #signal: AbortSignal;

  constructor(signal: AbortSignal, draw: (elapsed: number) => void) {
    this.#draw = draw;
    this.#signal = signal;
    this.#loop.run((elapsed) => {
      this.#advance(elapsed);
      return !signal.aborted;
    });
    signal.addEventListener('abort', () => {
      this.#loop.stop();
      for (const { finish } of this.#running) {
        finish();
      }
      this.#running.clear();
    });
  }

  async play(duration: number, change: Change, ease: Ease = smoothly): Promise<void> {
    const { promise, resolve } = Promise.withResolvers<null>();
    this.#running.add({
      change,
      duration,
      ease,
      finish: () => {
        resolve(null);
      },
      time: 0,
    });
    await promise;
    this.#signal.throwIfAborted();
  }

  async rest(duration: number): Promise<void> {
    await this.play(duration, () => {});
  }

  #advance(elapsed: number): void {
    for (const tween of this.#running) {
      tween.time += elapsed;
      const share = Math.min(tween.time / tween.duration, 1);
      tween.change(tween.ease(share));
      if (share === 1) {
        this.#running.delete(tween);
        tween.finish();
      }
    }
    this.#draw(elapsed);
  }
}

export function arcOf(share: number): number {
  return Math.sin(share * Math.PI);
}

export function evenly(share: number): number {
  return share;
}

export function mix(start: number, end: number, share: number): number {
  return start + (end - start) * share;
}

export function smoothly(share: number): number {
  return mix(1, 0, HALF + Math.cos(share * Math.PI) * HALF);
}

type Change = (share: number) => void;

type Ease = (share: number) => number;

type Tween = { change: Change; duration: number; ease: Ease; finish: () => void; time: number };

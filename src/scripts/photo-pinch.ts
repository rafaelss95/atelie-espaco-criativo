import { findPart, findParts } from '#scripts/elements';
import { sharpenPhoto } from '#scripts/photo-zoom';
import { PHOTO_PASSED_EVENT } from '#scripts/item-gallery';

const GROWN_SCALE = 1.05;
const HALF = 0.5;
const LARGEST_SCALE = 4;

export class PhotoPinch {
  readonly #fingers = new Map<number, Point>();
  readonly #frame: HTMLElement;
  #left = 0;
  #scale = 1;
  #top = 0;

  constructor(frame: HTMLElement) {
    this.#frame = frame;
  }

  restore(): void {
    this.#left = 0;
    this.#scale = 1;
    this.#top = 0;
    this.#frame.toggleAttribute('data-settling', true);
    this.#draw();
  }

  start(signal: AbortSignal): void {
    const frame = this.#frame;
    const surface = findPart('gallery-surface', HTMLElement, frame);
    if (surface == null) {
      return;
    }
    const press = (event: PointerEvent): void => {
      if (event.pointerType !== 'touch' || !surface.contains(event.target as Node)) {
        return;
      }
      this.#fingers.set(event.pointerId, pointOf(event));
      if (this.#isHeld) {
        event.stopPropagation();
      }
    };
    const follow = (event: PointerEvent): void => {
      const before = this.#fingers.get(event.pointerId);
      if (before == null || !this.#isHeld) {
        if (before != null) {
          this.#fingers.set(event.pointerId, pointOf(event));
        }
        return;
      }
      event.stopPropagation();
      frame.toggleAttribute('data-settling', false);
      const old = this.#gesture();
      this.#fingers.set(event.pointerId, pointOf(event));
      this.#move(old, this.#gesture());
    };
    const release = (event: PointerEvent): void => {
      this.#fingers.delete(event.pointerId);
      if (this.#fingers.size === 0 && this.#scale < GROWN_SCALE) {
        this.restore();
      }
    };
    const restore = (): void => {
      this.restore();
    };
    frame.addEventListener('pointerdown', press, { capture: true, signal });
    frame.addEventListener('pointermove', follow, { capture: true, signal });
    document.addEventListener('pointerup', release, { signal });
    document.addEventListener('pointercancel', release, { signal });
    findPart('gallery-restore', HTMLButtonElement, frame)?.addEventListener('click', restore, {
      signal,
    });
    frame.addEventListener(PHOTO_PASSED_EVENT, restore, { signal });
    frame.closest('dialog')?.addEventListener('close', restore, { signal });
  }

  get #isHeld(): boolean {
    return this.#fingers.size > 1 || this.#scale >= GROWN_SCALE;
  }

  #draw(): void {
    const { style } = this.#frame;
    style.setProperty('--pinch-left', `${String(this.#left)}px`);
    style.setProperty('--pinch-scale', String(this.#scale));
    style.setProperty('--pinch-top', `${String(this.#top)}px`);
    this.#frame.toggleAttribute('data-grown', this.#scale >= GROWN_SCALE);
  }

  #gesture(): Gesture {
    const [first, second] = [...this.#fingers.values()];
    if (first == null) {
      return { left: 0, spread: 1, top: 0 };
    }
    if (second == null) {
      return { ...first, spread: 1 };
    }
    return {
      left: (first.left + second.left) * HALF,
      spread: Math.hypot(first.left - second.left, first.top - second.top),
      top: (first.top + second.top) * HALF,
    };
  }

  #move(old: Gesture, now: Gesture): void {
    const { height, left, top, width } = this.#frame.getBoundingClientRect();
    const scale = Math.min(LARGEST_SCALE, Math.max(1, (this.#scale * now.spread) / old.spread));
    const growth = scale / this.#scale;
    const middle = { left: left + width * HALF, top: top + height * HALF };
    const reach = { left: (scale - 1) * width * HALF, top: (scale - 1) * height * HALF };
    const wanted = {
      left: now.left - middle.left - growth * (old.left - middle.left - this.#left),
      top: now.top - middle.top - growth * (old.top - middle.top - this.#top),
    };
    this.#left = Math.min(reach.left, Math.max(-reach.left, wanted.left));
    this.#scale = scale;
    this.#top = Math.min(reach.top, Math.max(-reach.top, wanted.top));
    this.#draw();
    const slide = findParts('gallery-slide', HTMLElement, this.#frame).find(({ inert }) => !inert);
    if (slide != null && scale >= GROWN_SCALE) {
      sharpenPhoto(slide);
    }
  }
}

function pointOf({ clientX, clientY }: PointerEvent): Point {
  return { left: clientX, top: clientY };
}

type Gesture = { left: number; spread: number; top: number };

type Point = { left: number; top: number };

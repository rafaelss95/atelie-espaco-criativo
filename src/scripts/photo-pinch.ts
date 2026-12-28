import type { FingerPoint, PinchPlace } from '#source/pinch-place';
import { DRAG_START_IN_PIXELS } from '#scripts/drag';
import { findPart } from '#scripts/elements';
import { PHOTO_PASSED_EVENT } from '#scripts/item-gallery';
import { sharpenPhoto } from '#scripts/photo-zoom';
import { shownSlide } from '#scripts/shown-slide';
import { gripOf, pinchedPlace, wholePlace } from '#source/pinch-place';

const GROWN_SCALE = 1.05;
const PERCENT = 100;

export class PhotoPinch {
  readonly #fingers = new Map<number, FingerPoint>();
  readonly #frame: HTMLElement;
  #isPinching = false;
  readonly #letGo: () => void;
  #place = wholePlace;
  readonly #restoreButton: HTMLButtonElement | null;
  #slide: HTMLElement | null = null;
  #start: FingerPoint = { left: 0, top: 0 };
  readonly #surface: HTMLElement | null;

  constructor(frame: HTMLElement, letGo: () => void) {
    this.#frame = frame;
    this.#letGo = letGo;
    this.#restoreButton = findPart('gallery-restore', HTMLButtonElement, frame);
    this.#surface = findPart('gallery-surface', HTMLElement, frame);
  }

  start(signal: AbortSignal): void {
    const dialog = this.#frame.closest('dialog');
    const surface = this.#surface;
    const measurePage = (): void => {
      const scale = visualViewport?.scale ?? 1;
      this.#frame.toggleAttribute('data-page-grown', scale >= GROWN_SCALE);
    };
    const release = this.#release.bind(this);
    const restore = this.#restore.bind(this);
    const restoreFromButton = (): void => {
      dialog?.focus();
      this.#restore();
    };
    measurePage();
    visualViewport?.addEventListener('resize', measurePage, { signal });
    surface?.addEventListener('pointercancel', release, { capture: true, signal });
    surface?.addEventListener('pointerdown', this.#press.bind(this), { capture: true, signal });
    surface?.addEventListener('pointermove', this.#follow.bind(this), { capture: true, signal });
    surface?.addEventListener('pointerup', release, { capture: true, signal });
    dialog?.addEventListener('close', restore, { signal });
    this.#frame.addEventListener(PHOTO_PASSED_EVENT, restore, { signal });
    this.#restoreButton?.addEventListener('click', restoreFromButton, { signal });
  }

  get #isHeld(): boolean {
    return this.#isPinching || this.#place.scale >= GROWN_SCALE;
  }

  get #photo(): HTMLElement | null {
    return this.#slide == null ? null : findPart('gallery-photo', HTMLElement, this.#slide);
  }

  #follow(event: PointerEvent): void {
    if (!this.#fingers.has(event.pointerId)) {
      return;
    }
    const from = gripOf([...this.#fingers.values()]);
    this.#fingers.set(event.pointerId, pointOf(event));
    if (this.#isHeld) {
      event.stopPropagation();
      if (this.#isPinching || this.#hasLeft(pointOf(event))) {
        this.#surface?.toggleAttribute('data-dragged', true);
      }
      const to = gripOf([...this.#fingers.values()]);
      this.#photo?.toggleAttribute('data-settling', false);
      this.#show(pinchedPlace(this.#place, { from, to }, this.#frame.getBoundingClientRect()));
    }
  }

  #hasLeft({ left, top }: FingerPoint): boolean {
    return Math.hypot(left - this.#start.left, top - this.#start.top) >= DRAG_START_IN_PIXELS;
  }

  #press(event: PointerEvent): void {
    if (event.isPrimary) {
      this.#start = pointOf(event);
      this.#surface?.toggleAttribute('data-dragged', false);
    }
    const isPageGrown = Object.hasOwn(this.#frame.dataset, 'pageGrown');
    if (event.pointerType !== 'touch' || isPageGrown) {
      return;
    }
    this.#fingers.set(event.pointerId, pointOf(event));
    if (this.#fingers.size > 1 && !this.#isPinching) {
      this.#isPinching = true;
      this.#letGo();
    }
    this.#takeSlide();
    if (this.#isHeld) {
      event.stopPropagation();
    }
  }

  #release({ pointerId }: PointerEvent): void {
    this.#fingers.delete(pointerId);
    if (this.#fingers.size > 0) {
      return;
    }
    this.#isPinching = false;
    if (this.#place.scale < GROWN_SCALE) {
      this.#restore();
    }
  }

  #restore(): void {
    this.#photo?.toggleAttribute('data-settling', true);
    this.#show(wholePlace);
  }

  #show(place: PinchPlace): void {
    const isGrown = place.scale >= GROWN_SCALE;
    const photo = this.#photo;
    this.#place = place;
    this.#restoreButton?.toggleAttribute('data-shown', isGrown);
    photo?.style.setProperty('--pinch-left', `${String(place.left * PERCENT)}%`);
    photo?.style.setProperty('--pinch-scale', String(place.scale));
    photo?.style.setProperty('--pinch-top', `${String(place.top * PERCENT)}%`);
    if (isGrown && this.#slide != null) {
      sharpenPhoto(this.#slide);
    }
  }

  #takeSlide(): void {
    const slide = shownSlide(this.#frame);
    if (slide !== this.#slide) {
      this.#restore();
      this.#slide = slide;
    }
  }
}

function pointOf({ clientX, clientY }: PointerEvent): FingerPoint {
  return { left: clientX, top: clientY };
}

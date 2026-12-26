import { startDrag } from '#scripts/drag';
import { findPart, findParts, prefersReducedMotion } from '#scripts/elements';
import { startPhotoPeek } from '#scripts/photo-peek';
import { labelPhotoCount } from '#source/copy';
import { WheelPush } from '#source/wheel-push';

const FLICK_IN_PIXELS_PER_MILLISECOND = 0.2;
const GLIDE_EASE = 'cubic-bezier(0.33, 1, 0.68, 1)';
const GLIDE_EASE_PACE = 3;
const HALF_RATIO = 0.5;
const LONGEST_GLIDE_IN_MILLISECONDS = 420;
const PERCENT = 100;
const SHORTEST_GLIDE_IN_MILLISECONDS = 240;
export const PHOTO_PASSED_EVENT = 'photo:passed';

export class LabelGallery {
  readonly isMouseDraggable = false;
  readonly isRing = true;
  readonly #arrows: ReadonlyArray<HTMLButtonElement>;
  readonly #choices: ReadonlyArray<HTMLButtonElement>;
  readonly #count: HTMLElement | null;
  #current = 0;
  readonly #frame: HTMLElement;
  #glide: Animation | null = null;
  #hasPassed = false;
  #heldOffset: number | null = null;
  #offset = 0;
  readonly #onShow: (view: string) => void;
  #peekedFrom: number | null = null;
  readonly #slides: ReadonlyArray<GallerySlide>;
  readonly #surface: HTMLElement;
  readonly #texts: ReadonlyArray<ReadonlyArray<HTMLElement>>;
  readonly #track: HTMLElement;
  readonly #wheel = new WheelPush();

  constructor(root: HTMLElement, { frame, onShow, surface, track }: GalleryParts) {
    this.#arrows = findParts('gallery-arrow', HTMLButtonElement, frame);
    this.#choices = findParts('gallery-choice', HTMLButtonElement, root);
    this.#count = findPart('gallery-count', HTMLElement, frame);
    this.#frame = frame;
    this.#onShow = onShow;
    this.#slides = findParts('gallery-slide', HTMLElement, track).map((element) => ({
      element,
      picture: element.querySelector('img'),
    }));
    this.#surface = surface;
    this.#texts = [
      findParts('gallery-name', HTMLElement, root.closest('dialog') ?? root),
      findParts('gallery-text', HTMLElement, root),
    ];
    this.#track = track;
  }

  coast(speed: number): void {
    const moved = this.#offset - (this.#heldOffset ?? this.#offset);
    const isFlick = Math.abs(speed) >= FLICK_IN_PIXELS_PER_MILLISECOND;
    const isPassing = isFlick
      ? Math.sign(moved) === Math.sign(speed)
      : Math.abs(moved) >= HALF_RATIO;
    this.#heldOffset = null;
    this.#move(isPassing ? Math.sign(moved) : 0, speed);
    if (isPassing) {
      this.#tellPass();
    }
  }

  pass(direction: number): void {
    this.step(direction);
    this.#tellPass();
  }

  peek(index: number): void {
    this.#peekedFrom ??= this.#current;
    this.#turnTo(index);
  }

  shift(distance: number, time: number): void {
    if (this.#heldOffset == null) {
      if (this.#wheel.isNew(distance, time)) {
        this.pass(Math.sign(distance));
      }
      return;
    }
    this.#hasPassed = true;
    this.#offset += distance / this.#track.clientWidth;
    this.#place();
    this.#load();
  }

  showMark(mark: string): void {
    this.#choose(this.#slides.findIndex(({ element }) => element.dataset.mark === mark));
  }

  showView(view: string): void {
    const index = this.#slides.findIndex(({ element }) => element.dataset.view === view);
    this.#stopGlide();
    this.#peekedFrom = null;
    this.#settle(Math.max(0, index));
    this.#write();
    this.#offset = 0;
    this.#place();
    this.#load();
  }

  start(signal: AbortSignal): void {
    for (const [index, choice] of this.#choices.entries()) {
      const choose = (): void => {
        const isAnother = index !== this.#chosen;
        this.#choose(index);
        if (isAnother) {
          this.#tellPass();
        }
      };
      choice.addEventListener('click', choose, { signal });
    }
    startPhotoPeek(this.#choices, this, signal);
    for (const arrow of this.#arrows) {
      const pass = (): void => {
        this.pass(arrow.dataset.step === '1' ? 1 : -1);
      };
      arrow.addEventListener('click', pass, { signal });
    }
    for (const pin of findParts('label-use-pin', HTMLElement, this.#track)) {
      const approach = (): void => {
        this.showMark(pin.dataset.mark ?? '');
        this.#tellPass();
      };
      pin.addEventListener('click', approach, { signal });
    }
    this.#startPictures(signal);
    startDrag(this.#surface, this, signal);
  }

  step(direction: number): void {
    if (this.#peekedFrom == null) {
      this.#turn(direction);
    } else {
      this.#choose(this.#around(this.#peekedFrom + direction));
    }
  }

  stop(): void {
    this.#stopGlide();
    if (this.#peekedFrom != null) {
      this.#choose(this.#current);
    }
    this.#heldOffset = this.#offset;
  }

  stopPeek(): void {
    if (this.#peekedFrom != null) {
      this.#turnTo(this.#peekedFrom);
      this.#peekedFrom = null;
    }
  }

  get isCoasting(): boolean {
    return this.#glide != null;
  }

  get view(): string {
    return this.#slides[this.#chosen]?.element.dataset.view ?? '';
  }

  get #chosen(): number {
    return this.#peekedFrom ?? this.#current;
  }

  #around(index: number): number {
    const { length } = this.#slides;
    return ((index % length) + length) % length;
  }

  #choose(index: number): void {
    if (this.#slides[index] == null) {
      return;
    }
    this.#peekedFrom = null;
    this.#turnTo(index);
    this.#write();
    this.#onShow(this.view);
  }

  #glideFrom(offset: number, speed: number): void {
    const track = this.#track;
    const pace = Math.abs(speed) / track.clientWidth;
    const duration = Math.min(
      LONGEST_GLIDE_IN_MILLISECONDS,
      Math.max(SHORTEST_GLIDE_IN_MILLISECONDS, (GLIDE_EASE_PACE * Math.abs(offset)) / pace),
    );
    const glide = track.animate(
      { transform: [shiftedBy(-offset), shiftedBy(0)] },
      { duration, easing: GLIDE_EASE },
    );
    this.#glide = glide;
    glide.addEventListener('finish', () => {
      if (this.#glide === glide) {
        this.#glide = null;
      }
    });
  }

  #load(): void {
    const slide = this.#slides[this.#current];
    const isLoading = slide != null && Object.hasOwn(slide.element.dataset, 'loading');
    this.#frame.toggleAttribute('data-loading', isLoading);
    findPart('picture-loading', HTMLElement, this.#frame)?.toggleAttribute(
      'data-running',
      isLoading,
    );
    for (const { element, picture } of this.#wanted(isLoading)) {
      element.toggleAttribute('data-waiting', false);
      if (picture != null) {
        picture.loading = 'eager';
      }
    }
  }

  #move(distance: number, speed = 0): void {
    const farthest = this.#slides.length - 1;
    const offset = Math.min(farthest, Math.max(-farthest, this.#offset - distance));
    this.#settle(this.#around(this.#current + distance));
    this.#offset = offset;
    this.#place();
    this.#offset = 0;
    this.#track.style.removeProperty('transform');
    if (offset !== 0 && !prefersReducedMotion()) {
      this.#glideFrom(offset, speed);
    }
    this.#load();
  }

  #place(): void {
    const { length } = this.#slides;
    const offset = this.#offset;
    const slidesBefore = Math.floor((length - 1) * HALF_RATIO);
    const first = Math.min(
      Math.floor(offset),
      Math.max(-slidesBefore, Math.ceil(offset) - length + 1),
    );
    for (const [index, { element }] of this.#slides.entries()) {
      const place = first + this.#around(index - this.#current - first);
      element.style.setProperty('transform', shiftedBy(place));
    }
    this.#track.style.setProperty('transform', shiftedBy(-offset));
  }

  #settle(index: number): void {
    const shown = this.#slides[index]?.element;
    const hidden = this.#slides[this.#current]?.element;
    if (shown == null || hidden == null || shown === hidden) {
      return;
    }
    const isFocused = hidden.contains(document.activeElement);
    this.#current = index;
    this.#hasPassed = true;
    for (const [place, { element }] of this.#slides.entries()) {
      element.inert = place !== index;
    }
    if (isFocused) {
      shown.querySelector('button')?.focus({ preventScroll: true });
    }
    this.#write();
    this.#onShow(this.view);
  }

  #startPictures(signal: AbortSignal): void {
    for (const { element, picture } of this.#slides) {
      if (picture == null) {
        continue;
      }
      const arrive = (): void => {
        element.toggleAttribute('data-loading', false);
        if (this.#track.clientWidth > 0) {
          this.#load();
        }
      };
      element.toggleAttribute('data-loading', !picture.complete);
      picture.addEventListener('error', arrive, { signal });
      picture.addEventListener('load', arrive, { signal });
    }
  }

  #stopGlide(): void {
    const glide = this.#glide;
    if (glide == null) {
      return;
    }
    const track = this.#track;
    const { m41: distance } = new DOMMatrix(getComputedStyle(track).transform);
    this.#glide = null;
    this.#offset = -distance / track.clientWidth;
    this.#place();
    glide.cancel();
  }

  #tellPass(): void {
    this.#frame.dispatchEvent(new Event(PHOTO_PASSED_EVENT, { bubbles: true }));
  }

  #turn(distance: number): void {
    this.#stopGlide();
    this.#move(distance);
  }

  #turnTo(index: number): void {
    if (index !== this.#current) {
      const { length } = this.#slides;
      const forward = this.#around(index - this.#current);
      this.#turn(forward > length * HALF_RATIO ? forward - length : forward);
    }
  }

  #wanted(isLoading: boolean): ReadonlyArray<GallerySlide> {
    if (isLoading) {
      return this.#slides.slice(this.#current, this.#current + 1);
    }
    const isFirstOnly = this.#current === 0 && !this.#hasPassed;
    return isFirstOnly ? this.#slides.filter((_slide, index) => index <= 1) : this.#slides;
  }

  #write(): void {
    const { length } = this.#slides;
    for (const [index, choice] of this.#choices.entries()) {
      if (index === this.#chosen) {
        choice.setAttribute('aria-current', 'true');
      } else {
        choice.removeAttribute('aria-current');
      }
    }
    for (const texts of this.#texts) {
      for (const [index, text] of texts.entries()) {
        text.toggleAttribute('data-current', index === this.#current);
      }
    }
    if (this.#count != null) {
      this.#count.textContent = labelPhotoCount(this.#current, length);
    }
  }
}

function shiftedBy(share: number): string {
  return `translateX(${String(share * PERCENT)}%)`;
}

type GalleryParts = {
  frame: HTMLElement;
  onShow: (view: string) => void;
  surface: HTMLElement;
  track: HTMLElement;
};

type GallerySlide = { element: HTMLElement; picture: HTMLImageElement | null };

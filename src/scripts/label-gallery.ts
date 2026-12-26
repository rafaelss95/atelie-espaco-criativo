import { findPart, findParts, prefersReducedMotion } from '#scripts/elements';
import { labelPhotoCount } from '#source/copy';

export class LabelGallery {
  readonly #arrows: ReadonlyArray<HTMLButtonElement>;
  readonly #choices: ReadonlyArray<HTMLButtonElement>;
  readonly #count: HTMLElement | null;
  #current = 0;
  #destination: number | null = null;
  readonly #frame: HTMLElement;
  readonly #onShow: (view: string) => void;
  readonly #slides: ReadonlyArray<GallerySlide>;
  readonly #texts: ReadonlyArray<HTMLElement>;
  readonly #track: HTMLElement;

  constructor(root: HTMLElement, { frame, onShow, track }: GalleryParts) {
    this.#arrows = findParts('gallery-arrow', HTMLButtonElement, frame);
    this.#choices = findParts('gallery-choice', HTMLButtonElement, root);
    this.#count = findPart('gallery-count', HTMLElement, frame);
    this.#frame = frame;
    this.#onShow = onShow;
    this.#slides = findParts('gallery-slide', HTMLElement, track).map((element) => ({
      element,
      picture: element.querySelector('img'),
    }));
    this.#texts = findParts('gallery-text', HTMLElement, root);
    this.#track = track;
  }

  get view(): string {
    return this.#slides[this.#current]?.element.dataset.view ?? '';
  }

  place(): void {
    if (this.#track.clientWidth > 0) {
      this.#scroll('instant');
      this.#load();
    }
  }

  showMark(mark: string): void {
    this.#show(this.#slides.findIndex(({ element }) => element.dataset.mark === mark));
  }

  showView(view: string): void {
    const index = this.#slides.findIndex(({ element }) => element.dataset.view === view);
    this.#settle(Math.max(0, index));
    this.place();
  }

  start(signal: AbortSignal): void {
    const follow = (): void => {
      this.#follow();
    };
    const hold = (): void => {
      this.#destination = null;
    };
    this.#track.addEventListener('scroll', follow, { passive: true, signal });
    for (const name of ['pointerdown', 'touchstart', 'wheel']) {
      this.#track.addEventListener(name, hold, { passive: true, signal });
    }
    for (const [index, choice] of this.#choices.entries()) {
      const choose = (): void => {
        this.#show(index);
      };
      choice.addEventListener('click', choose, { signal });
    }
    for (const arrow of this.#arrows) {
      const pass = (): void => {
        this.step(arrow.dataset.step === '1' ? 1 : -1);
      };
      arrow.addEventListener('click', pass, { signal });
    }
    for (const pin of findParts('label-use-pin', HTMLElement, this.#track)) {
      const approach = (): void => {
        this.showMark(pin.dataset.mark ?? '');
      };
      pin.addEventListener('click', approach, { signal });
    }
    this.#startPictures(signal);
  }

  step(distance: number): void {
    this.#show(this.#current + distance);
  }

  #follow(): void {
    const { clientWidth, scrollLeft } = this.#track;
    if (clientWidth === 0) {
      return;
    }
    const index = Math.round(scrollLeft / clientWidth);
    if (this.#destination == null || this.#destination === index) {
      this.#destination = null;
      this.#settle(index);
      this.#load();
    }
  }

  #load(): void {
    const slide = this.#slides[this.#current];
    const isLoading = slide?.picture?.complete === false;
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

  #scroll(behavior: ScrollBehavior): void {
    const left = this.#slides[this.#current]?.element.offsetLeft ?? 0;
    this.#track.scrollTo({ behavior, left });
  }

  #settle(index: number): void {
    const shown = this.#slides[index]?.element;
    const hidden = this.#slides[this.#current]?.element;
    if (shown == null || hidden == null || shown === hidden) {
      return;
    }
    const isFocused = hidden.contains(document.activeElement);
    this.#current = index;
    for (const [place, { element }] of this.#slides.entries()) {
      element.inert = place !== index;
    }
    if (isFocused) {
      shown.querySelector('button')?.focus({ preventScroll: true });
    }
    this.#write();
    this.#onShow(this.view);
  }

  #show(index: number): void {
    if (this.#slides[index] == null) {
      return;
    }
    this.#settle(index);
    this.#destination = index;
    this.#scroll(prefersReducedMotion() ? 'instant' : 'smooth');
    this.#load();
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

  #wanted(isLoading: boolean): ReadonlyArray<GallerySlide> {
    if (isLoading) {
      return this.#slides.slice(this.#current, this.#current + 1);
    }
    return this.#current === 0 ? this.#slides.filter((_slide, index) => index === 1) : this.#slides;
  }

  #write(): void {
    const { length } = this.#slides;
    for (const [index, choice] of this.#choices.entries()) {
      if (index === this.#current) {
        choice.setAttribute('aria-current', 'true');
      } else {
        choice.removeAttribute('aria-current');
      }
    }
    for (const [index, text] of this.#texts.entries()) {
      text.toggleAttribute('data-current', index === this.#current);
    }
    const [previous, next] = this.#arrows;
    if (previous != null && next != null) {
      const isPassing = this.#arrows.some((arrow) => arrow === document.activeElement);
      previous.hidden = this.#current === 0;
      next.hidden = this.#current === length - 1;
      if (isPassing) {
        (next.hidden ? previous : next).focus();
      }
    }
    if (this.#count != null) {
      this.#count.textContent = labelPhotoCount(this.#current, length);
    }
  }
}

type GalleryParts = { frame: HTMLElement; onShow: (view: string) => void; track: HTMLElement };

type GallerySlide = { element: HTMLElement; picture: HTMLImageElement | null };

import { findParts, pixelLength, prefersReducedMotion } from '#store/store-elements.ts';

const CALM_IN_MILLISECONDS = 420;
const FASTEST_IN_PIXELS_PER_MILLISECOND = 6;
const LONGEST_FRAME_IN_MILLISECONDS = 48;
const NEAR = 0.02;
const PASS_IN_MILLISECONDS = 650;
const PASS_POWER = 3;
const SLOWEST_IN_PIXELS_PER_MILLISECOND = 0.02;
const SMALL_SCREEN_QUERY = '(width <= 45rem)';

export class KitRing {
  public isCoasting = false;
  private readonly copies: ReadonlyArray<HTMLElement>;
  private readonly dots: ReadonlyArray<HTMLElement>;
  private readonly firstPlace: number;
  private frame = 0;
  private readonly kits: ReadonlyArray<HTMLElement>;
  private leadingIndex = 0;
  private offset = 0;
  private step = 0;
  private readonly track: HTMLElement;

  public constructor(track: HTMLElement, firstPlace: number) {
    this.firstPlace = firstPlace;
    this.track = track;
    this.kits = [...track.querySelectorAll<HTMLElement>('[data-position]')];
    this.copies = Array.from({ length: 2 }, () => this.kits.map((kit) => copyOf(kit))).flat();
    this.dots = findParts('kit-dot', HTMLElement);
  }

  public coast(speed: number): void {
    const size = Math.min(FASTEST_IN_PIXELS_PER_MILLISECOND, Math.abs(speed));
    let pace = Math.sign(speed) * size;
    this.run((elapsed) => {
      const share = Math.exp(-elapsed / CALM_IN_MILLISECONDS);
      this.offset += pace * CALM_IN_MILLISECONDS * (1 - share);
      pace *= share;
      return Math.abs(pace) > SLOWEST_IN_PIXELS_PER_MILLISECOND;
    });
    this.isCoasting = true;
  }

  public async pass(direction = 1): Promise<void> {
    const { offset, step, track } = this;
    const place = offset / step;
    const target =
      step * (direction > 0 ? Math.floor(place + NEAR) + 1 : Math.ceil(place - NEAR) - 1);
    if (!prefersReducedMotion()) {
      this.glide(target);
      return;
    }
    const options = { duration: 400 };
    await track.animate({ opacity: [1, 0] }, options).finished;
    this.place(target);
    await track.animate({ opacity: [0, 1] }, options).finished;
  }

  public resize(): void {
    const { copies, kits, track } = this;
    const { currentPlace } = this;
    const isRing = globalThis.matchMedia(SMALL_SCREEN_QUERY).matches;
    track.toggleAttribute('data-ring', isRing);
    this.stop();
    if (!isRing) {
      for (const copy of copies) {
        copy.remove();
      }
      track.style.removeProperty('transform');
      return;
    }
    track.prepend(...copies.slice(0, kits.length));
    track.append(...copies.slice(kits.length));
    this.step = this.measureStep();
    this.place(currentPlace * this.step);
  }

  public shift(distance: number): void {
    this.stop();
    this.place(this.offset + distance);
  }

  public show(kit: Element): void {
    const index = this.kits.findIndex((other) => other.contains(kit));
    if (index !== -1 && this.isRing) {
      this.stop();
      this.place(index * this.step);
    }
  }

  public stop(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.isCoasting = false;
  }

  public get currentPlace(): number {
    return this.step > 0 ? this.offset / this.step : this.firstPlace;
  }

  public get isMoving(): boolean {
    return this.frame !== 0;
  }

  public get isRing(): boolean {
    return Object.hasOwn(this.track.dataset, 'ring');
  }

  private glide(target: number): void {
    const start = this.offset;
    let time = 0;
    this.run((elapsed) => {
      time += elapsed;
      const share = Math.min(1, time / PASS_IN_MILLISECONDS);
      this.offset = start + (target - start) * (1 - (1 - share) ** PASS_POWER);
      return share < 1;
    });
  }

  private mark(leadingIndex: number): void {
    if (this.leadingIndex === leadingIndex) {
      return;
    }
    this.leadingIndex = leadingIndex;
    for (const [index, dot] of this.dots.entries()) {
      dot.toggleAttribute('data-current', index === leadingIndex);
    }
  }

  private measureStep(): number {
    const { kits, track } = this;
    const [first] = kits;
    const gap = pixelLength(getComputedStyle(track).columnGap);
    return (first?.getBoundingClientRect().width ?? 0) + gap;
  }

  private place(offset: number): void {
    const { kits, step, track } = this;
    const round = kits.length * step;
    this.offset = offset - Math.floor(offset / round) * round;
    track.style.setProperty('transform', `translateX(${String(-round - this.offset)}px)`);
    this.mark(Math.round(this.offset / step) % kits.length);
  }

  private run(advance: (elapsed: number) => boolean): void {
    this.stop();
    let latest = performance.now();
    const move = (now: number): void => {
      const elapsed = Math.max(0, Math.min(LONGEST_FRAME_IN_MILLISECONDS, now - latest));
      latest = now;
      const isGoing = advance(elapsed);
      this.place(this.offset);
      this.frame = isGoing ? requestAnimationFrame(move) : 0;
      this.isCoasting &&= isGoing;
    };
    this.frame = requestAnimationFrame(move);
  }
}

function copyOf(kit: HTMLElement): HTMLElement {
  const copy = document.importNode(kit, true);
  copy.setAttribute('aria-hidden', 'true');
  delete copy.dataset.position;
  for (const link of copy.querySelectorAll('a')) {
    link.tabIndex = -1;
  }
  for (const picture of copy.querySelectorAll('img')) {
    picture.loading = 'eager';
  }
  return copy;
}

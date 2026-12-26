import type { Box, DeskSize, DeskView, Grip, Hold, Point } from '#source/desk-view';
import { DeskDrag } from '#scripts/desk-drag';
import { startDeskHover } from '#scripts/desk-hover';
import { startDeskMouse, startDeskWheel } from '#scripts/desk-mouse';
import { startDeskTouch } from '#scripts/desk-touch';
import { findPart, findParts } from '#scripts/elements';
import { startPictureLoading } from '#scripts/picture-loading';
import {
  hoveredView,
  isAlmostWhole,
  pinchedView,
  resizedView,
  viewAround,
  viewInside,
  wholeView,
} from '#source/desk-view';

const FREE_ZOOM = 'free';

export class DeskZoom {
  readonly #desk: HTMLElement;
  readonly #frame: HTMLElement;
  readonly #nameMark: (mark: string) => void;
  #near: ReadonlyArray<SVGRectElement> = [];
  readonly #pins: ReadonlyArray<HTMLElement>;
  readonly #scene: HTMLElement;
  readonly #sizes: ReadonlyArray<HTMLInputElement>;
  readonly #things: ReadonlyArray<SVGRectElement>;
  #view = wholeView;
  #width = 0;

  constructor(desk: HTMLElement, { frame, nameMark, scene }: DeskParts) {
    this.#desk = desk;
    this.#frame = frame;
    this.#nameMark = nameMark;
    this.#pins = findParts('label-uses-pin', HTMLElement, desk);
    this.#scene = scene;
    this.#sizes = findParts('label-uses-option', HTMLInputElement, desk);
    this.#things = findParts('label-uses-thing', SVGRectElement, desk);
  }

  fit(): void {
    const size = this.#deskSize();
    if (size.width === 0) {
      return;
    }
    if (this.#near.length > 0) {
      this.#place(this.#viewOf(this.#near));
    } else if (this.#width > 0) {
      this.#place(viewInside(resizedView(this.#view, size.width / this.#width), size));
    }
  }

  hold(grip: Grip): Hold {
    const frame = this.#frame.getBoundingClientRect();
    const scene = this.#scene.getBoundingClientRect();
    const view = {
      left: scene.left - frame.left,
      top: scene.top - frame.top,
      zoom: scene.width / frame.width,
    };
    return { grip, view };
  }

  hover(share: Point): void {
    if (this.isWhole()) {
      this.#desk.toggleAttribute('data-hovered', true);
      this.#write(hoveredView(share, this.#deskSize()));
    }
  }

  isWhole(): boolean {
    return this.#view.zoom === 1;
  }

  leave(): void {
    this.#desk.toggleAttribute('data-hovered', false);
    this.#write(this.#view);
  }

  move(hold: Hold, grip: Grip): void {
    const view = pinchedView(hold, grip, this.#deskSize());
    const { zoom = '' } = this.#desk.dataset;
    const isWhole = view.zoom === 1 || (zoom.length === 0 && isAlmostWhole(view));
    this.#near = [];
    this.#name(isWhole ? '' : FREE_ZOOM, '');
    this.#desk.toggleAttribute('data-held', true);
    this.#place(view);
  }

  open(mark: string): void {
    this.showWhole();
    this.toggleMark(mark);
  }

  settle(): void {
    this.#desk.toggleAttribute('data-held', false);
    if (isAlmostWhole(this.#view)) {
      this.showWhole();
    }
  }

  showWhole(): void {
    this.#near = [];
    this.#desk.toggleAttribute('data-held', false);
    this.#name('', '');
    this.#place(wholeView);
  }

  toggleMark(mark: string): void {
    if (mark.length === 0 || this.#desk.dataset.mark === mark) {
      this.showWhole();
      return;
    }
    this.#show(
      mark,
      mark,
      this.#things.filter(({ dataset }) => dataset.mark === mark),
    );
  }

  toggleThing(thing: SVGRectElement): void {
    const { mark = '', thing: name = '' } = thing.dataset;
    if (this.#desk.dataset.zoom === name) {
      this.showWhole();
      return;
    }
    this.#show(name, mark, [thing]);
  }

  #boxOf(thing: SVGRectElement): Box {
    const scene = this.#scene.getBoundingClientRect();
    const box = thing.getBoundingClientRect();
    const scale = scene.width / this.#scene.offsetWidth;
    return {
      bottom: (box.bottom - scene.top) / scale,
      left: (box.left - scene.left) / scale,
      right: (box.right - scene.left) / scale,
      top: (box.top - scene.top) / scale,
    };
  }

  #deskSize(): DeskSize {
    const { offsetHeight, offsetWidth } = this.#scene;
    return { height: offsetHeight, shownHeight: this.#frame.clientHeight, width: offsetWidth };
  }

  #name(zoom: string, mark: string): void {
    this.#desk.dataset.mark = mark;
    this.#desk.dataset.zoom = zoom;
    const isFree = zoom.length > 0 && mark.length === 0;
    for (const size of this.#sizes) {
      size.checked = !isFree && size.dataset.mark === mark;
    }
    for (const pin of this.#pins) {
      pin.toggleAttribute('data-near', pin.dataset.mark === mark);
    }
    for (const thing of this.#things) {
      thing.toggleAttribute('data-near', thing.dataset.thing === zoom);
    }
    this.#nameMark(mark);
  }

  #place(view: DeskView): void {
    this.#view = view;
    this.#width = this.#scene.offsetWidth;
    this.#desk.toggleAttribute('data-hovered', false);
    this.#write(view);
  }

  #show(zoom: string, mark: string, things: ReadonlyArray<SVGRectElement>): void {
    this.#near = things;
    this.#desk.toggleAttribute('data-held', false);
    this.#name(zoom, mark);
    this.fit();
  }

  #viewOf(things: ReadonlyArray<SVGRectElement>): DeskView {
    const boxes = things.map((thing) => this.#boxOf(thing));
    return viewAround(boxes, this.#deskSize());
  }

  #write({ left, top, zoom }: DeskView): void {
    const { style } = this.#desk;
    style.setProperty('--desk-place', `${String(left)}px ${String(top)}px`);
    style.setProperty('--desk-zoom', String(zoom));
  }
}

export function startDeskZoom(
  desk: HTMLElement,
  nameMark: (mark: string) => void,
  signal: AbortSignal,
): DeskZoom | null {
  const frame = findPart('label-uses-frame', HTMLElement, desk);
  const scene = findPart('label-uses-scene', HTMLElement, desk);
  const picture = scene?.querySelector('img');
  if (frame == null || picture == null || scene == null) {
    return null;
  }
  const zoom = new DeskZoom(desk, { frame, nameMark, scene });
  for (const place of [
    findParts('label-uses-pin', HTMLElement, desk),
    findParts('label-uses-option', HTMLElement, desk),
  ].flat()) {
    const toggle = (): void => {
      zoom.toggleMark(place.dataset.mark ?? '');
    };
    place.addEventListener('click', toggle, { signal });
  }
  for (const thing of findParts('label-uses-thing', SVGRectElement, desk)) {
    const toggle = (): void => {
      zoom.toggleThing(thing);
    };
    thing.addEventListener('click', toggle, { signal });
  }
  const observer = new ResizeObserver(() => {
    zoom.fit();
  });
  observer.observe(frame);
  signal.addEventListener('abort', () => {
    observer.unobserve(frame);
  });
  startPictureLoading(frame, picture, signal);
  startDeskHover(frame, zoom, signal);
  const drag = new DeskDrag(zoom);
  startDeskMouse(frame, drag, signal);
  startDeskTouch({ frame, stage: desk.closest('dialog') ?? desk }, drag, signal);
  startDeskWheel(frame, { drag, zoom }, signal);
  return zoom;
}

type DeskParts = { frame: HTMLElement; nameMark: (mark: string) => void; scene: HTMLElement };

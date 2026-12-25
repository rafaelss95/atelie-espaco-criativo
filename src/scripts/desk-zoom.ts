import type { Box, DeskSize, DeskView, Grip, Hold } from '#source/desk-view';
import { startDeskTouch } from '#scripts/desk-touch';
import { findPart, findParts } from '#scripts/elements';
import { isAlmostWhole, pinchedView, viewAround, viewInside, wholeView } from '#source/desk-view';

const PINCHED_ZOOM = 'pinch';

export class DeskZoom {
  private readonly desk: HTMLElement;
  private readonly frame: HTMLElement;
  private readonly scene: HTMLElement;
  private readonly sizes: ReadonlyArray<HTMLButtonElement>;
  private readonly things: ReadonlyArray<SVGRectElement>;
  private view = wholeView;
  private readonly whole: HTMLElement;

  public constructor(desk: HTMLElement, { frame, scene, whole }: DeskParts) {
    this.desk = desk;
    this.frame = frame;
    this.scene = scene;
    this.whole = whole;
    this.sizes = findParts('label-desk-size', HTMLButtonElement, desk);
    this.things = findParts('label-desk-thing', SVGRectElement, desk);
  }

  public chosenSize(): HTMLButtonElement | undefined {
    return this.sizes.find(({ dataset }) => dataset.mark === this.desk.dataset.mark);
  }

  public fit(): void {
    this.place(viewInside(this.view, this.deskSize()));
  }

  public hold(grip: Grip): Hold {
    return { grip, view: this.view };
  }

  public isWhole(): boolean {
    return this.view.zoom === 1;
  }

  public pinch(hold: Hold, grip: Grip): void {
    if (grip.distance > 0) {
      this.name(PINCHED_ZOOM, '');
    }
    this.place(pinchedView(hold, grip, this.deskSize()));
  }

  public settle(): void {
    if (isAlmostWhole(this.view)) {
      this.showWhole();
    }
  }

  public showWhole(): void {
    this.name('', '');
    this.place(wholeView);
  }

  public toggleMark(mark: string): void {
    if (this.desk.dataset.mark === mark) {
      this.showWhole();
      return;
    }
    this.show(
      mark,
      mark,
      this.things.filter(({ dataset }) => dataset.mark === mark),
    );
  }

  public toggleThing(thing: SVGRectElement): void {
    const { mark = '', thing: name = '' } = thing.dataset;
    if (this.desk.dataset.zoom === name) {
      this.showWhole();
      return;
    }
    this.show(name, mark, [thing]);
  }

  private boxOf(thing: SVGRectElement): Box {
    const scene = this.scene.getBoundingClientRect();
    const box = thing.getBoundingClientRect();
    const scale = scene.width / this.scene.offsetWidth;
    return {
      bottom: (box.bottom - scene.top) / scale,
      left: (box.left - scene.left) / scale,
      right: (box.right - scene.left) / scale,
      top: (box.top - scene.top) / scale,
    };
  }

  private deskSize(): DeskSize {
    const { offsetHeight, offsetWidth } = this.scene;
    return { height: offsetHeight, shownHeight: this.frame.clientHeight, width: offsetWidth };
  }

  private name(zoom: string, mark: string): void {
    this.desk.dataset.mark = mark;
    this.desk.dataset.zoom = zoom;
    for (const size of this.sizes) {
      size.ariaPressed = String(size.dataset.mark === mark);
    }
    for (const thing of this.things) {
      thing.toggleAttribute('data-near', thing.dataset.thing === zoom);
    }
    this.whole.toggleAttribute('hidden', zoom.length === 0);
  }

  private place(view: DeskView): void {
    this.view = view;
    const { style } = this.desk;
    style.setProperty('--desk-place', `${String(view.left)}px ${String(view.top)}px`);
    style.setProperty('--desk-zoom', String(view.zoom));
  }

  private show(zoom: string, mark: string, things: ReadonlyArray<SVGRectElement>): void {
    this.name(zoom, mark);
    this.place(
      viewAround(
        things.map((thing) => this.boxOf(thing)),
        this.deskSize(),
      ),
    );
  }
}

export function startDeskZoom(desk: HTMLElement, signal: AbortSignal): DeskZoom | null {
  const frame = findPart('label-desk-frame', HTMLElement, desk);
  const scene = findPart('label-desk-scene', HTMLElement, desk);
  const whole = findPart('label-desk-whole', HTMLButtonElement, desk);
  if (frame == null || scene == null || whole == null) {
    return null;
  }
  const zoom = new DeskZoom(desk, { frame, scene, whole });
  const showWhole = (): void => {
    const size = zoom.chosenSize();
    zoom.showWhole();
    size?.focus({ preventScroll: true });
  };
  whole.addEventListener('click', showWhole, { signal });
  for (const place of [
    findParts('label-desk-pin', HTMLElement, desk),
    findParts('label-desk-size', HTMLElement, desk),
  ].flat()) {
    const toggle = (): void => {
      zoom.toggleMark(place.dataset.mark ?? '');
    };
    place.addEventListener('click', toggle, { signal });
  }
  for (const thing of findParts('label-desk-thing', SVGRectElement, desk)) {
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
  startDeskTouch(desk, frame, zoom, signal);
  return zoom;
}

type DeskParts = { frame: HTMLElement; scene: HTMLElement; whole: HTMLElement };

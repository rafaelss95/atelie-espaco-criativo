import type { Point } from '#source/desk-view';

export function startDeskHover(frame: HTMLElement, zoom: HoveredZoom, signal: AbortSignal): void {
  const follow = ({ clientX, clientY, pointerType }: PointerEvent): void => {
    if (pointerType !== 'mouse' || Object.hasOwn(frame.dataset, 'loading')) {
      return;
    }
    const { height, left, top, width } = frame.getBoundingClientRect();
    zoom.hover({ left: (clientX - left) / width, top: (clientY - top) / height });
  };
  const leave = (): void => {
    zoom.leave();
  };
  frame.addEventListener('click', follow, { signal });
  frame.addEventListener('pointerleave', leave, { signal });
  frame.addEventListener('pointermove', follow, { signal });
}

type HoveredZoom = { hover: (share: Point) => void; leave: () => void };

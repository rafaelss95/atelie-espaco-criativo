import type { DeskDrag } from '#scripts/desk-drag';
import type { Point } from '#source/desk-view';
import { gripOf } from '#source/desk-view';

export function startDeskTouch(frame: HTMLElement, drag: DeskDrag, signal: AbortSignal): void {
  const take = (event: TouchEvent): void => {
    const fingers = fingersOn(frame, event);
    if (fingers.length > 1 && event.cancelable) {
      event.preventDefault();
    }
    if (fingers.length === 0) {
      drag.release();
      return;
    }
    drag.take(gripOf(fingers));
  };
  const follow = (event: TouchEvent): void => {
    if (drag.follow(gripOf(fingersOn(frame, event))) && event.cancelable) {
      event.preventDefault();
    }
  };
  frame.addEventListener('touchcancel', take, { signal });
  frame.addEventListener('touchend', take, { signal });
  frame.addEventListener('touchmove', follow, { passive: false, signal });
  frame.addEventListener('touchstart', take, { passive: false, signal });
}

function fingersOn(frame: HTMLElement, { touches }: TouchEvent): Point[] {
  const { left, top } = frame.getBoundingClientRect();
  return [...touches].flatMap(({ clientX, clientY, target }) =>
    target instanceof Node && frame.contains(target)
      ? [{ left: clientX - left, top: clientY - top }]
      : [],
  );
}

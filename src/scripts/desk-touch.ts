import type { DeskDrag } from '#scripts/desk-drag';
import type { Point } from '#source/desk-view';
import { gripOf, meetsDesk } from '#source/desk-view';

export function startDeskTouch(
  { frame, stage }: TouchParts,
  drag: DeskDrag,
  signal: AbortSignal,
): void {
  const begin = (event: TouchEvent): void => {
    const fingers = fingersOn(frame, event);
    if (!meetsDesk(fingers, frame.getBoundingClientRect())) {
      return;
    }
    if (fingers.length > 1) {
      keepFromPage(event);
    }
    drag.take(gripOf(fingers));
  };
  const follow = (event: TouchEvent): void => {
    if (drag.follow(gripOf(fingersOn(frame, event)))) {
      keepFromPage(event);
    }
  };
  const lift = (event: TouchEvent): void => {
    if (drag.isMoving()) {
      keepFromPage(event);
    }
    const fingers = fingersOn(frame, event);
    if (fingers.length === 0) {
      drag.release();
    } else {
      drag.retake(gripOf(fingers));
    }
  };
  stage.addEventListener('touchcancel', lift, { signal });
  stage.addEventListener('touchend', lift, { signal });
  stage.addEventListener('touchmove', follow, { passive: false, signal });
  stage.addEventListener('touchstart', begin, { passive: false, signal });
}

function fingersOn(frame: HTMLElement, { touches }: TouchEvent): Point[] {
  const { left, top } = frame.getBoundingClientRect();
  return [...touches].map(({ clientX, clientY }) => ({ left: clientX - left, top: clientY - top }));
}

function keepFromPage(event: TouchEvent): void {
  if (event.cancelable) {
    event.preventDefault();
  }
}

type TouchParts = { frame: HTMLElement; stage: HTMLElement };

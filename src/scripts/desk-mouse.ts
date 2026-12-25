import type { DeskDrag, MovedZoom } from '#scripts/desk-drag';
import type { Grip } from '#source/desk-view';
import { ignoreClickAfterDrag } from '#scripts/drag';
import { gripOf } from '#source/desk-view';

const MAIN_BUTTON_PRESSED = 1;
const WHEEL_ZOOM_SPEED = 0.01;

export function startDeskMouse(frame: HTMLElement, drag: DeskDrag, signal: AbortSignal): void {
  const take = (event: PointerEvent): void => {
    frame.toggleAttribute('data-dragged', false);
    if (isPressed(event)) {
      drag.take(gripOn(frame, event));
    }
  };
  const follow = (event: PointerEvent): void => {
    if (isPressed(event) && drag.follow(gripOn(frame, event))) {
      frame.setPointerCapture(event.pointerId);
      frame.toggleAttribute('data-dragged', true);
    }
  };
  const release = ({ pointerType }: PointerEvent): void => {
    if (pointerType === 'mouse') {
      drag.release();
    }
  };
  frame.addEventListener('pointercancel', release, { signal });
  frame.addEventListener('pointerdown', take, { signal });
  frame.addEventListener('pointermove', follow, { signal });
  frame.addEventListener('pointerup', release, { signal });
  ignoreClickAfterDrag(frame, signal);
}

export function startDeskWheel(
  frame: HTMLElement,
  { drag, zoom }: WheelParts,
  signal: AbortSignal,
): void {
  const turn = (event: WheelEvent): void => {
    const { ctrlKey, deltaX, deltaY } = event;
    if (!ctrlKey && zoom.isWhole()) {
      return;
    }
    event.preventDefault();
    const grip = gripOn(frame, event);
    if (ctrlKey) {
      const distance = Math.exp(-deltaY * WHEEL_ZOOM_SPEED);
      zoom.move(zoom.hold({ ...grip, distance: 1 }), { ...grip, distance });
    } else {
      zoom.move(zoom.hold(grip), { ...grip, left: grip.left - deltaX, top: grip.top - deltaY });
    }
    if (deltaY > 0) {
      zoom.settle();
    }
    drag.retake(grip);
  };
  frame.addEventListener('wheel', turn, { passive: false, signal });
}

function gripOn(frame: HTMLElement, { clientX, clientY }: MouseEvent): Grip {
  const { left, top } = frame.getBoundingClientRect();
  return gripOf([{ left: clientX - left, top: clientY - top }]);
}

function isPressed({ buttons, pointerType }: PointerEvent): boolean {
  return pointerType === 'mouse' && buttons === MAIN_BUTTON_PRESSED;
}

type WheelParts = { drag: DeskDrag; zoom: MovedZoom };

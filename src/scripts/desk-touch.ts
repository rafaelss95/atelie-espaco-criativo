import type { Grip, Hold } from '#source/desk-view';
import { gripOf } from '#source/desk-view';

const DRAG_START_IN_PIXELS = 6;

export function startDeskTouch(
  desk: HTMLElement,
  frame: HTMLElement,
  zoom: PinchedZoom,
  signal: AbortSignal,
): void {
  let hold: Hold | null = null;
  const take = (event: TouchEvent): void => {
    const fingers = fingersOn(frame, event);
    if (fingers.length > 1 && event.cancelable) {
      event.preventDefault();
    }
    hold = fingers.length === 0 ? null : zoom.hold(gripOf(fingers));
  };
  const follow = (event: TouchEvent): void => {
    const grip = gripOf(fingersOn(frame, event));
    const isResting = zoom.isWhole() || (!Object.hasOwn(desk.dataset, 'held') && isTap(hold, grip));
    if (hold == null || (grip.distance === 0 && isResting)) {
      return;
    }
    if (event.cancelable) {
      event.preventDefault();
    }
    if (!Object.hasOwn(desk.dataset, 'held')) {
      hold = zoom.hold(grip);
      desk.toggleAttribute('data-held', true);
    }
    zoom.pinch(hold, grip);
  };
  const release = (event: TouchEvent): void => {
    take(event);
    if (hold == null) {
      desk.toggleAttribute('data-held', false);
      zoom.settle();
    }
  };
  frame.addEventListener('touchcancel', release, { signal });
  frame.addEventListener('touchend', release, { signal });
  frame.addEventListener('touchmove', follow, { passive: false, signal });
  frame.addEventListener('touchstart', take, { passive: false, signal });
}

function fingersOn(frame: HTMLElement, { touches }: TouchEvent): Finger[] {
  const { left, top } = frame.getBoundingClientRect();
  return [...touches].flatMap(({ clientX, clientY, target }) =>
    target instanceof Node && frame.contains(target)
      ? [{ left: clientX - left, top: clientY - top }]
      : [],
  );
}

function isTap(hold: Hold | null, { left, top }: Grip): boolean {
  return (
    hold == null || Math.hypot(left - hold.grip.left, top - hold.grip.top) < DRAG_START_IN_PIXELS
  );
}

type Finger = { left: number; top: number };

type PinchedZoom = {
  hold: (grip: Grip) => Hold;
  isWhole: () => boolean;
  pinch: (hold: Hold, grip: Grip) => void;
  settle: () => void;
};

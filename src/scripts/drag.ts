const SAMPLE_IN_MILLISECONDS = 90;
const directions = new Map([
  ['ArrowLeft', -1],
  ['ArrowRight', 1],
]);
export const DRAG_START_IN_PIXELS = 6;

function ignoreClickAfterDrag(carousel: HTMLElement, signal: AbortSignal): void {
  carousel.addEventListener(
    'click',
    (event) => {
      if (Object.hasOwn(carousel.dataset, 'dragged') && event.detail > 0) {
        event.preventDefault();
        event.stopPropagation();
      }
      carousel.toggleAttribute('data-dragged', false);
    },
    { capture: true, signal },
  );
}

export function startDrag(carousel: HTMLElement, ring: DraggedRing, signal: AbortSignal): void {
  let drag: Drag | null = null;
  const begin = (event: PointerEvent): void => {
    const isMouse = event.pointerType === 'mouse';
    if ((isMouse && !ring.isMouseDraggable) || !event.isPrimary || !ring.isRing) {
      return;
    }
    if (isMouse) {
      carousel.setPointerCapture(event.pointerId);
    }
    carousel.toggleAttribute('data-dragged', ring.isCoasting);
    ring.stop();
    drag = { isMoving: false, samples: [sampleOf(event)], start: event };
  };
  const follow = (event: PointerEvent): void => {
    const latest = drag?.samples.at(-1);
    if (drag == null || latest == null || !event.isPrimary) {
      return;
    }
    const across = Math.abs(event.clientX - drag.start.clientX);
    const down = Math.abs(event.clientY - drag.start.clientY);
    if (!drag.isMoving && (across < DRAG_START_IN_PIXELS || across < down)) {
      return;
    }
    drag.isMoving = true;
    carousel.toggleAttribute('data-dragged', true);
    ring.shift(latest.across - event.clientX, event.timeStamp);
    const oldest = event.timeStamp - SAMPLE_IN_MILLISECONDS;
    const recentSamples = drag.samples.filter(({ time }) => time > oldest);
    drag.samples = [...recentSamples, sampleOf(event)];
  };
  const release = (event: PointerEvent): void => {
    if (drag != null) {
      ring.coast(drag.isMoving ? speedOf(drag.samples, event.timeStamp) : 0);
    }
    drag = null;
  };
  carousel.addEventListener('pointerdown', begin, { signal });
  carousel.addEventListener('pointermove', follow, { signal });
  carousel.addEventListener('pointerup', release, { signal });
  carousel.addEventListener('pointercancel', release, { signal });
  ignoreClickAfterDrag(carousel, signal);
  listenToKeysAndWheel(carousel, ring, signal);
}

function listenToKeysAndWheel(carousel: HTMLElement, ring: DraggedRing, signal: AbortSignal): void {
  carousel.addEventListener(
    'keydown',
    (event) => {
      const direction = directions.get(event.key);
      if (direction != null && ring.isRing) {
        event.preventDefault();
        ring.pass(direction);
      }
    },
    { signal },
  );
  carousel.addEventListener(
    'wheel',
    (event) => {
      if (ring.isRing && Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        event.preventDefault();
        ring.shift(event.deltaX, event.timeStamp);
      }
    },
    { passive: false, signal },
  );
}

function sampleOf({ clientX, timeStamp }: PointerEvent): Sample {
  return { across: clientX, time: timeStamp };
}

function speedOf(samples: ReadonlyArray<Sample>, now: number): number {
  const recentSamples = samples.filter(({ time }) => time > now - SAMPLE_IN_MILLISECONDS);
  const [first] = recentSamples;
  const last = recentSamples.at(-1);
  if (first == null || last == null || last.time === first.time) {
    return 0;
  }
  return (first.across - last.across) / (last.time - first.time);
}

type Drag = { isMoving: boolean; samples: ReadonlyArray<Sample>; start: PointerEvent };

type DraggedRing = {
  coast: (speed: number) => void;
  readonly isCoasting: boolean;
  readonly isMouseDraggable: boolean;
  readonly isRing: boolean;
  pass: (direction: number) => void;
  shift: (distance: number, time: number) => void;
  stop: () => void;
};

type Sample = { across: number; time: number };

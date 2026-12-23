import type { KitRing } from '#store/store-kit-ring.ts';

const DRAG_START_IN_PIXELS = 6;
const SAMPLE_IN_MILLISECONDS = 90;
const directions = new Map([
  ['ArrowLeft', -1],
  ['ArrowRight', 1],
]);

export function startKitDrag(carousel: HTMLElement, ring: KitRing, signal: AbortSignal): void {
  let drag: Drag | null = null;
  const begin = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse' || !event.isPrimary || !ring.isRing) {
      return;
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
    ring.shift(latest.across - event.clientX);
    const oldest = event.timeStamp - SAMPLE_IN_MILLISECONDS;
    const recent = drag.samples.filter(({ time }) => time > oldest);
    drag.samples = [...recent, sampleOf(event)];
  };
  const release = (event: PointerEvent): void => {
    if (drag?.isMoving === true) {
      ring.coast(speedOf(drag.samples, event.timeStamp));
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

function listenToKeysAndWheel(carousel: HTMLElement, ring: KitRing, signal: AbortSignal): void {
  carousel.addEventListener(
    'keydown',
    (event) => {
      const direction = directions.get(event.key);
      if (direction != null && ring.isRing) {
        event.preventDefault();
        void ring.pass(direction);
      }
    },
    { signal },
  );
  carousel.addEventListener(
    'focusin',
    ({ target }) => {
      if (target instanceof HTMLAnchorElement && target.matches(':focus-visible')) {
        ring.show(target);
      }
    },
    { signal },
  );
  carousel.addEventListener(
    'wheel',
    (event) => {
      if (ring.isRing && Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        event.preventDefault();
        ring.shift(event.deltaX);
      }
    },
    { passive: false, signal },
  );
}

function sampleOf({ clientX, timeStamp }: PointerEvent): Sample {
  return { across: clientX, time: timeStamp };
}

function speedOf(samples: ReadonlyArray<Sample>, now: number): number {
  const recent = samples.filter(({ time }) => time > now - SAMPLE_IN_MILLISECONDS);
  const [first] = recent;
  const last = recent.at(-1);
  if (first == null || last == null || last.time === first.time) {
    return 0;
  }
  return (first.across - last.across) / (last.time - first.time);
}

type Drag = { isMoving: boolean; samples: ReadonlyArray<Sample>; start: PointerEvent };

type Sample = { across: number; time: number };

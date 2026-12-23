import type { Store } from '#store/store-state.ts';
import { findPart } from '#store/store-elements.ts';
import { startKitDrag } from '#store/store-kit-drag.ts';
import { KitRing } from '#store/store-kit-ring.ts';
import { isReturningHome } from '#store/store-return.ts';
import { readStored, StorageKind, writeStored } from '#store/store-storage.ts';

const CHECK_IN_MILLISECONDS = 250;
const FIRST_REST_IN_MILLISECONDS = 1000;
const PLACE_STORAGE_KEY = 'home-kit';
const POINTER_QUERY = '(hover: hover)';
const REST_IN_MILLISECONDS = 2200;

export function startKitCarousel({ signal }: Store): void {
  const carousel = findPart('kit-carousel', HTMLElement);
  const track = findPart('kit-track', HTMLElement);
  if (carousel == null || track == null) {
    return;
  }
  const place = isReturningHome() ? readStored(StorageKind.SESSION, PLACE_STORAGE_KEY) : null;
  const ring = new KitRing(track, Number(place));
  if (place != null) {
    ring.resize();
  }
  document.addEventListener(
    'astro:before-preparation',
    () => {
      writeStored(StorageKind.SESSION, PLACE_STORAGE_KEY, String(ring.currentPlace));
    },
    { signal },
  );
  const observer = new ResizeObserver(() => {
    ring.resize();
  });
  observer.observe(carousel);
  signal.addEventListener('abort', () => {
    observer.unobserve(carousel);
    ring.stop();
  });
  startKitDrag(carousel, ring, signal);
  passOften(ring, carousel, signal);
}

function isHeld(carousel: HTMLElement): boolean {
  const isPointed = globalThis.matchMedia(POINTER_QUERY).matches && carousel.matches(':hover');
  return isPointed || carousel.matches(':focus-visible, :has(:focus-visible)');
}

function isOnScreen(carousel: HTMLElement): boolean {
  const { bottom, top } = carousel.getBoundingClientRect();
  return bottom > 0 && top < globalThis.innerHeight;
}

function passOften(ring: KitRing, carousel: HTMLElement, signal: AbortSignal): void {
  let isTouched = false;
  let nextAt = Date.now() + REST_IN_MILLISECONDS;
  const touch = ({ type }: Event): void => {
    isTouched = type === 'touchstart';
  };
  for (const name of ['touchcancel', 'touchend', 'touchstart']) {
    carousel.addEventListener(name, touch, { passive: true, signal });
  }
  const timer = globalThis.setInterval(() => {
    if (!isOnScreen(carousel)) {
      nextAt = Date.now() + FIRST_REST_IN_MILLISECONDS;
      return;
    }
    if (isTouched || ring.isMoving) {
      nextAt = Date.now() + REST_IN_MILLISECONDS;
      return;
    }
    if (Date.now() < nextAt || isHeld(carousel) || !ring.isRing) {
      return;
    }
    nextAt = Date.now() + REST_IN_MILLISECONDS;
    void ring.pass();
  }, CHECK_IN_MILLISECONDS);
  signal.addEventListener('abort', () => {
    globalThis.clearInterval(timer);
  });
}

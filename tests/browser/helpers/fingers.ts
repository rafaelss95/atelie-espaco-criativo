import type { Locator } from '@playwright/test';
import { boxOf } from '#tests/browser/helpers/boxes';

const STEP_COUNT = 8;

export async function holdFingers(
  place: Locator,
  paths: ReadonlyArray<FingerPath>,
  touched = place,
): Promise<void> {
  const box = await boxOf(place);
  const fingersAt = (share: number): Finger[] =>
    paths.map(({ from, to }, identifier) => ({
      clientX: box.x + box.width * (from.left + (to.left - from.left) * share),
      clientY: box.y + box.height * (from.top + (to.top - from.top) * share),
      identifier,
    }));
  await touch(touched, 'touchstart', fingersAt(0));
  for (let step = 1; step <= STEP_COUNT; step += 1) {
    await touch(touched, 'touchmove', fingersAt(step / STEP_COUNT));
  }
}

export async function liftFingers(touched: Locator): Promise<void> {
  await touch(touched, 'touchend', []);
}

export async function slideFingers(
  place: Locator,
  paths: ReadonlyArray<FingerPath>,
): Promise<void> {
  await holdFingers(place, paths);
  await liftFingers(place);
}

async function touch(
  touched: Locator,
  type: string,
  fingers: ReadonlyArray<Finger>,
): Promise<void> {
  await touched.dispatchEvent(type, {
    changedTouches: fingers,
    targetTouches: fingers,
    touches: fingers,
  });
}

type Finger = { clientX: number; clientY: number; identifier: number };

type FingerPath = { from: Place; to: Place };

type Place = { left: number; top: number };

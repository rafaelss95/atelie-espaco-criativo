import type { Locator } from '@playwright/test';
import { boxOf } from '#tests/browser/helpers/boxes';

const STEP_COUNT = 8;

export async function slideFingers(
  place: Locator,
  paths: ReadonlyArray<FingerPath>,
): Promise<void> {
  const box = await boxOf(place);
  const fingersAt = (share: number): Finger[] =>
    paths.map(({ from, to }, identifier) => ({
      clientX: box.x + box.width * (from.left + (to.left - from.left) * share),
      clientY: box.y + box.height * (from.top + (to.top - from.top) * share),
      identifier,
    }));
  const touch = async (type: string, fingers: ReadonlyArray<Finger>): Promise<void> => {
    await place.dispatchEvent(type, {
      changedTouches: fingers,
      targetTouches: fingers,
      touches: fingers,
    });
  };
  await touch('touchstart', fingersAt(0));
  for (let step = 1; step <= STEP_COUNT; step += 1) {
    await touch('touchmove', fingersAt(step / STEP_COUNT));
  }
  await touch('touchend', []);
}

type Finger = { clientX: number; clientY: number; identifier: number };

type FingerPath = { from: Place; to: Place };

type Place = { left: number; top: number };

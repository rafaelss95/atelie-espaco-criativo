import type { SceneManner } from '#scripts/child-scene';
import type { Page } from '#scripts/state';
import { gestures } from '#scripts/child-gestures';
import { gestureWeights } from '#scripts/child-poses';
import { playScene, whileMotionIsWelcome } from '#scripts/child-scene';
import { findPart } from '#scripts/elements';

const manner: SceneManner = {
  gesturePause: { high: 4400, low: 1600 },
  gestures,
  isGreeting: false,
  leanInRadians: 0.8378,
  startPause: { high: 2800, low: 2200 },
  talkPause: null,
  weights: gestureWeights,
};

export function startChildren(page: Page): void {
  const stage = findPart('hero-stage', HTMLElement);
  if (stage == null) {
    return;
  }
  whileMotionIsWelcome(page, (signal) => {
    playScene({ manner, signal, stage });
  });
}

import type { SceneManner } from '#store/store-child-scene.ts';
import type { Store } from '#store/store-state.ts';
import { gestureWeights } from '#store/store-child-poses.ts';
import { playScene, whileMotionIsWelcome } from '#store/store-child-scene.ts';
import { findPart } from '#store/store-elements.ts';

const manner: SceneManner = {
  gesturePause: { high: 4400, low: 1600 },
  isGreeting: false,
  leanInRadians: 0.8378,
  startPause: { high: 2800, low: 2200 },
  talkPause: null,
  weights: gestureWeights,
};

export function startChildren(store: Store): void {
  const stage = findPart('hero-stage', HTMLElement);
  if (stage == null) {
    return;
  }
  whileMotionIsWelcome(store, (signal) => {
    playScene({ manner, signal, stage });
  });
}

import type { SceneManner } from '#shop/shop-child-scene.ts';
import type { Shop } from '#shop/shop-state.ts';
import { gestureWeights } from '#shop/shop-child-poses.ts';
import { playScene, whileMotionIsWelcome } from '#shop/shop-child-scene.ts';
import { findPart } from '#shop/shop-elements.ts';

const manner: SceneManner = {
  gesturePause: { high: 4400, low: 1600 },
  isGreeting: false,
  leanInRadians: 0.8378,
  startPause: { high: 2800, low: 2200 },
  talkPause: null,
  weights: gestureWeights,
};

export function startChildren(shop: Shop): void {
  const stage = findPart('hero-stage', HTMLElement);
  if (stage == null) {
    return;
  }
  whileMotionIsWelcome(shop, (signal) => {
    playScene({ manner, signal, stage });
  });
}

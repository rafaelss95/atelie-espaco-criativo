import type { GestureWeights, Range } from '#store/store-child-poses.ts';
import type { Store } from '#store/store-state.ts';
import { gestures } from '#store/store-child-gestures.ts';
import { SchoolChild } from '#store/store-child.ts';
import { findParts } from '#store/store-elements.ts';

const MOTION_QUERY = '(prefers-reduced-motion: no-preference)';

export function playScene(scene: Scene): void {
  const { manner, signal, stage } = scene;
  let screen = Promise.withResolvers<null>();
  screen.resolve(null);
  const waitForScreen = async (): Promise<void> => {
    await screen.promise;
  };
  const children = findParts('school-child', HTMLElement, stage).map(
    (root) => new SchoolChild({ leanInRadians: manner.leanInRadians, root, signal, waitForScreen }),
  );
  const observer = new IntersectionObserver((entries) => {
    const isOnScreen = entries.at(-1)?.isIntersecting ?? false;
    stage.toggleAttribute('data-resting', !isOnScreen);
    if (isOnScreen) {
      screen.resolve(null);
    } else {
      screen = Promise.withResolvers<null>();
    }
  });
  observer.observe(stage);
  signal.addEventListener('abort', () => {
    observer.unobserve(stage);
    screen.resolve(null);
    for (const child of children) {
      child.settle();
    }
  });
  for (const child of children) {
    const friend = children.find((other) => other !== child);
    void play(child, friend, scene);
  }
}

export function whileMotionIsWelcome(store: Store, start: (signal: AbortSignal) => void): void {
  const motion = globalThis.matchMedia(MOTION_QUERY);
  let run = new AbortController();
  const restart = (): void => {
    run.abort();
    run = new AbortController();
    if (motion.matches) {
      start(AbortSignal.any([run.signal, store.signal]));
    }
  };
  motion.addEventListener('change', restart, { signal: store.signal });
  restart();
}

async function gestureOften(
  child: SchoolChild,
  friend: SchoolChild | undefined,
  { manner, signal }: Scene,
): Promise<void> {
  if (manner.isGreeting) {
    child.greet();
  }
  while (!signal.aborted) {
    await child.rest(manner.gesturePause);
    const name = child.chooseGesture(friend, manner.weights);
    if (name == null) {
      continue;
    }
    if (name === 'wave') {
      friend?.invite();
    }
    await child.perform(name, gestures[name]);
  }
}

async function play(
  child: SchoolChild,
  friend: SchoolChild | undefined,
  scene: Scene,
): Promise<void> {
  const { manner, signal } = scene;
  try {
    await child.rest(manner.startPause);
    await Promise.all([
      child.blinkOften(),
      child.lookAround(),
      gestureOften(child, friend, scene),
      manner.talkPause == null ? null : talkOften(child, manner.talkPause, signal),
    ]);
  } catch (error) {
    if (!signal.aborted) {
      throw error;
    }
  }
}

async function talkOften(child: SchoolChild, pause: Range, signal: AbortSignal): Promise<void> {
  while (!signal.aborted) {
    await child.talk();
    await child.rest(pause);
  }
}

type Scene = { manner: SceneManner; signal: AbortSignal; stage: HTMLElement };

export type SceneManner = {
  gesturePause: Range;
  isGreeting: boolean;
  leanInRadians: number;
  startPause: Range;
  talkPause: Range | null;
  weights: GestureWeights;
};

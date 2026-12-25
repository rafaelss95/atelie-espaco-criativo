import type { Gestures } from '#scripts/child-gestures';
import type { GestureWeights, Range } from '#scripts/child-poses';
import type { Page } from '#scripts/state';
import { SchoolChild } from '#scripts/child';
import { findParts } from '#scripts/elements';

const MOTION_QUERY = '(prefers-reduced-motion: no-preference)';

export function playScene(scene: Scene): ReadonlyArray<SchoolChild> {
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
    play(child, friend, scene).catch(reportError);
  }
  return children;
}

export function whileMotionIsWelcome(page: Page, start: (signal: AbortSignal) => void): void {
  const motion = globalThis.matchMedia(MOTION_QUERY);
  let run = new AbortController();
  const restart = (): void => {
    run.abort();
    run = new AbortController();
    if (motion.matches) {
      start(AbortSignal.any([run.signal, page.signal]));
    }
  };
  motion.addEventListener('change', restart, { signal: page.signal });
  restart();
}

export async function whileSceneLasts(
  signal: AbortSignal,
  work: () => Promise<void>,
): Promise<void> {
  try {
    await work();
  } catch (error) {
    if (!signal.aborted) {
      throw error;
    }
  }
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
    await child.perform(name, manner.gestures[name]);
  }
}

async function play(
  child: SchoolChild,
  friend: SchoolChild | undefined,
  scene: Scene,
): Promise<void> {
  const { manner, signal } = scene;
  await whileSceneLasts(signal, async () => {
    await child.rest(manner.startPause);
    await Promise.all([
      child.blinkOften(),
      child.lookAround(),
      gestureOften(child, friend, scene),
      manner.talkPause == null ? null : talkOften(child, manner.talkPause, signal),
    ]);
  });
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
  gestures: Gestures;
  isGreeting: boolean;
  leanInRadians: number;
  startPause: Range;
  talkPause: Range | null;
  weights: GestureWeights;
};

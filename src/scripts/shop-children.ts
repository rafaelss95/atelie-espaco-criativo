import type { Shop } from '#shop/shop-state.ts';
import { gestures } from '#shop/shop-child-gestures.ts';
import { SchoolChild } from '#shop/shop-child.ts';
import { findPart, findParts } from '#shop/shop-elements.ts';

const MOTION_QUERY = '(prefers-reduced-motion: no-preference)';
const gesturePause = { high: 4400, low: 1600 } as const;
const startPause = { high: 2800, low: 2200 } as const;

export function startChildren(shop: Shop): void {
  const stage = findPart('hero-stage', HTMLElement);
  if (stage == null) {
    return;
  }
  const motion = globalThis.matchMedia(MOTION_QUERY);
  let run = new AbortController();
  const restart = (): void => {
    run.abort();
    run = new AbortController();
    if (motion.matches) {
      startPlay(stage, AbortSignal.any([run.signal, shop.signal]));
    }
  };
  motion.addEventListener('change', restart, { signal: shop.signal });
  restart();
}

async function gestureOften(
  child: SchoolChild,
  friend: SchoolChild | undefined,
  signal: AbortSignal,
): Promise<void> {
  while (!signal.aborted) {
    await child.rest(gesturePause);
    const name = child.chooseGesture(friend);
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
  signal: AbortSignal,
): Promise<void> {
  try {
    await child.rest(startPause);
    await Promise.all([
      child.blinkOften(),
      child.lookAround(),
      gestureOften(child, friend, signal),
    ]);
  } catch (error) {
    if (!signal.aborted) {
      throw error;
    }
  }
}

function startPlay(stage: HTMLElement, signal: AbortSignal): void {
  let screen = Promise.withResolvers<null>();
  screen.resolve(null);
  const waitForScreen = async (): Promise<void> => {
    await screen.promise;
  };
  const children = findParts('school-child', HTMLElement, stage).map(
    (root) => new SchoolChild({ root, signal, waitForScreen }),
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
    void play(child, friend, signal);
  }
}

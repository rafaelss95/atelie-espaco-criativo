import type { GestureWeights } from '#scripts/child-poses';
import type { SceneManner } from '#scripts/child-scene';
import type { Page } from '#scripts/state';
import { gestures } from '#scripts/child-gestures';
import { playScene, whileMotionIsWelcome } from '#scripts/child-scene';
import { findPart, findParts } from '#scripts/elements';
import { playEachVisit } from '#scripts/visits';

const weights: GestureWeights = {
  brows: 1,
  hop: 4,
  lean: 2.5,
  nod: 2,
  stretch: 1,
  tilt: 2.5,
  wave: 4,
};
const answerManner: SceneManner = {
  gesturePause: { high: 1200, low: 400 },
  gestures,
  isGreeting: true,
  leanInRadians: 0,
  startPause: { high: 500, low: 400 },
  talkPause: { high: 8000, low: 4500 },
  weights,
};
const pairManner: SceneManner = {
  gesturePause: { high: 1200, low: 300 },
  gestures,
  isGreeting: true,
  leanInRadians: 0,
  startPause: { high: 1200, low: 500 },
  talkPause: { high: 14_000, low: 8000 },
  weights,
};

export function startFaqChildren(page: Page): void {
  const pair = findPart('faq-children', HTMLElement);
  const cue = findPart('faq-bubble', HTMLElement);
  if (cue == null || pair == null) {
    return;
  }
  whileMotionIsWelcome(page, (signal) => {
    enliven(pair, signal);
    playEachVisit({
      cue,
      play: (visit) => {
        pair.toggleAttribute('data-looking', false);
        pair.toggleAttribute('data-playing', true);
        visit.addEventListener('abort', () => {
          pair.toggleAttribute('data-playing', false);
        });
        playScene({ manner: pairManner, signal: visit, stage: pair });
      },
      signal,
      stage: pair,
    });
    for (const item of findParts('faq-item', HTMLDetailsElement)) {
      answerWhileOpen(item, signal);
    }
  });
}

function answerWhileOpen(item: HTMLDetailsElement, signal: AbortSignal): void {
  let run = new AbortController();
  const follow = (): void => {
    run.abort();
    run = new AbortController();
    if (item.open) {
      const turn = AbortSignal.any([run.signal, signal]);
      enliven(item, turn);
      playScene({ manner: answerManner, signal: turn, stage: item });
    }
  };
  item.addEventListener('toggle', follow, { signal });
  follow();
}

function copyFigure(name: string): HTMLElement | null {
  const figure = findPart('hero-stage', HTMLElement)?.querySelector<HTMLElement>(
    `[data-child="${name}"][data-pose="figure"]`,
  );
  if (figure == null) {
    return null;
  }
  const copy = document.importNode(figure, true);
  for (const element of [copy, ...copy.querySelectorAll<HTMLElement>('[data-pose]')]) {
    element.removeAttribute('style');
  }
  return copy;
}

function enliven(stage: HTMLElement, signal: AbortSignal): void {
  for (const child of findParts('school-child', HTMLElement, stage)) {
    const copy = copyFigure(child.dataset.child ?? '');
    if (copy == null) {
      continue;
    }
    child.append(copy);
    child.toggleAttribute('data-alive', true);
    signal.addEventListener('abort', () => {
      copy.remove();
      child.toggleAttribute('data-alive', false);
    });
  }
}

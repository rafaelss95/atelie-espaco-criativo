import type { SchoolChild } from '#scripts/child';
import type { Range, Step } from '#scripts/child-poses';
import type { SceneManner } from '#scripts/child-scene';
import type { Page } from '#scripts/state';
import { between } from '#scripts/child-poses';
import { playScene, whileMotionIsWelcome, whileSceneLasts } from '#scripts/child-scene';
import { findPart, findParts } from '#scripts/elements';
import { studentGestures, turnedOutward } from '#scripts/label-student-gestures';
import { playEachVisit } from '#scripts/visits';

const ask = {
  glance: { duration: 420, pause: { high: 420, low: 420 } },
  tilt: 6,
  wait: { high: 900, low: 900 },
} as const;
const HAIR_TIME = 1450;
const hairSwings = [
  { moment: 0.29, turnInDegrees: 8 },
  { moment: 0.67, turnInDegrees: -6 },
  {},
] as const;
const HALF = 0.5;
const lips = {
  apart: { height: { high: 1.05, low: 0.8 }, width: { high: 1, low: 0.88 } },
  beat: { high: 150, low: 105 },
  closing: { height: 0.35, width: 0.9 },
  near: { height: { high: 0.5, low: 0.3 }, width: { high: 0.98, low: 0.84 } },
} as const;
const LIPS_EDGE = 0.001;
const manner: SceneManner = {
  gesturePause: { high: 6500, low: 3500 },
  gestures: studentGestures,
  isGreeting: false,
  leanInRadians: 0,
  startPause: { high: 500, low: 200 },
  talkPause: null,
  weights: { brows: 0, hop: 1, lean: 2, nod: 2, stretch: 1, tilt: 3, wave: 2 },
};
const repeatPause = { high: 11_000, low: 9000 } as const;
const swell = {
  duration: 550,
  easing: 'ease-in-out',
  frames: [{ scale: 1 }, { offset: 0.4, scale: 1.06 }, { scale: 1 }],
};
const turns = [
  { move: askFriend, pause: { high: 450, low: 450 }, speechTime: 1500 },
  { move: flauntHair, pause: repeatPause, speechTime: 1400 },
] as const satisfies ReadonlyArray<Turn>;

export function startLabelTalk(page: Page): void {
  const stage = findPart('label-extra-call', HTMLElement);
  if (stage == null) {
    return;
  }
  whileMotionIsWelcome(page, (signal) => {
    const balloons = findParts('label-balloon', HTMLElement, stage);
    const [cue] = balloons;
    if (cue == null) {
      return;
    }
    for (const balloon of balloons) {
      balloon.toggleAttribute('data-waiting', true);
    }
    signal.addEventListener('abort', () => {
      for (const balloon of balloons) {
        balloon.toggleAttribute('data-waiting', false);
      }
    });
    playEachVisit({
      cue,
      play: (visit) => {
        visit.addEventListener('abort', () => {
          for (const balloon of balloons) {
            balloon.toggleAttribute('data-said', false);
          }
        });
        const children = playScene({ manner, signal: visit, stage });
        whileSceneLasts(visit, () => talkOften(children, balloons, visit)).catch(reportError);
      },
      signal,
      stage,
    });
  });
}

async function askFriend(child: SchoolChild): Promise<void> {
  const { glance, tilt, wait } = ask;
  await child.look(0, 1);
  await child.rest(glance.pause);
  await Promise.all([
    child.look(child.toward, 0),
    child.move('tilt', [{ turnInDegrees: child.toward * tilt }], glance.duration),
  ]);
  await child.rest(wait);
  await Promise.all([child.look(0, 0), child.move('tilt', [{}], glance.duration)]);
}

async function flauntHair(child: SchoolChild): Promise<void> {
  await child.move('tilt', turnedOutward(child, hairSwings), HAIR_TIME);
}

function mouthShape({ height, width }: MouthRange): Step {
  return { height: between(height), opacity: 1, width: between(width) };
}

async function moveLips(child: SchoolChild, duration: number): Promise<void> {
  const count = Math.round((duration / between(lips.beat)) * HALF);
  const words = Array.from({ length: count }, () => [
    mouthShape(lips.apart),
    mouthShape(lips.near),
  ]).flat();
  const end = 1 - LIPS_EDGE;
  child.place('shout', { ...lips.closing, opacity: 1 });
  await Promise.all([
    child.move(
      'smile',
      [{ moment: LIPS_EDGE, opacity: 0 }, { moment: end, opacity: 0 }, {}],
      duration,
    ),
    child.move(
      'shout',
      [...words, { ...lips.closing, moment: end, opacity: 1 }, { ...lips.closing, opacity: 0 }],
      duration,
      { easing: 'ease-in-out' },
    ),
  ]);
}

function showWords(balloon: HTMLElement): void {
  if (balloon.dataset.said == null) {
    balloon.toggleAttribute('data-said', true);
    return;
  }
  const { duration, easing, frames } = swell;
  balloon.animate(frames, { duration, easing });
}

async function talkOften(
  children: ReadonlyArray<SchoolChild>,
  balloons: ReadonlyArray<HTMLElement>,
  signal: AbortSignal,
): Promise<void> {
  let pauseBefore: Range = manner.startPause;
  while (!signal.aborted) {
    for (const [index, { move, pause, speechTime }] of turns.entries()) {
      const balloon = balloons[index];
      const child = children[index];
      const friend = children.find((other) => other !== child);
      if (balloon == null || child == null || friend == null) {
        return;
      }
      await child.rest(pauseBefore);
      showWords(balloon);
      whileSceneLasts(signal, () => move(child)).catch(reportError);
      whileSceneLasts(signal, () => friend.look(friend.toward, 0)).catch(reportError);
      await moveLips(child, speechTime);
      pauseBefore = pause;
    }
  }
}

type MouthRange = { height: Range; width: Range };

type Turn = { move: (child: SchoolChild) => Promise<void>; pause: Range; speechTime: number };

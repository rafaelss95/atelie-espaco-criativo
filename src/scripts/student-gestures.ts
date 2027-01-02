import type { SchoolChild } from '#scripts/child';
import type { Gestures } from '#scripts/child-gestures';
import type { Step } from '#scripts/child-poses';
import { gestures } from '#scripts/child-gestures';
import { between } from '#scripts/child-poses';

const CHEER_TIME = 1500;
const FLIGHT = 'cubic-bezier(0.2, 0.7, 0.5, 1)';
const LANDING = 'cubic-bezier(0.5, 0, 0.8, 0.5)';
const SETTLE_TIME = 150;
const cheerCounts = new WeakMap<SchoolChild, number>();
const hops = {
  duration: { high: 860, low: 720 },
  steps: [
    { easing: FLIGHT, height: 0.95, moment: 0.24, width: 1.03 },
    { downInPercent: -4, easing: LANDING, moment: 0.5 },
    { height: 0.965, moment: 0.74, width: 1.02 },
    {},
  ],
} as const;
const jumps = [
  { easing: FLIGHT, height: 0.88, moment: 0.1, width: 1.07 },
  { downInPercent: -4.5, easing: LANDING, moment: 0.27, width: 0.98 },
  { easing: FLIGHT, height: 0.92, moment: 0.43, width: 1.05 },
  { downInPercent: -3.5, easing: LANDING, moment: 0.59, width: 0.99 },
  { height: 0.96, moment: 0.74, width: 1.02 },
  {},
] as const;
const swings = [
  { moment: 0.1, turnInDegrees: 16 },
  { moment: 0.27, turnInDegrees: -12 },
  { moment: 0.41, turnInDegrees: 14 },
  { moment: 0.55, turnInDegrees: -12 },
  { moment: 0.67, turnInDegrees: 14 },
  { moment: 0.78, turnInDegrees: -7 },
  {},
] as const;
const wave = {
  beat: { high: 210, low: 170 },
  count: { high: 4, low: 2 },
  lean: 4,
  lift: { high: 340, low: 260 },
  turns: { inward: -9, outward: 17 },
} as const;
export const studentGestures: Gestures = {
  ...gestures,
  hop: async (child) => {
    if (cheersOf(child) === 0) {
      await child.move('figure', hops.steps, between(hops.duration));
    }
  },
  stretch: async (child) => {
    if (cheersOf(child) === 0) {
      await gestures.stretch(child);
    }
  },
  wave: waveHand,
};

export async function cheer(child: SchoolChild): Promise<void> {
  cheerCounts.set(child, cheersOf(child) + 1);
  await Promise.all([
    child.move('figure', [{}], SETTLE_TIME),
    child.move('jump', jumps, CHEER_TIME),
    child.move('arm', turnedOutward(child, swings), CHEER_TIME),
  ]);
  cheerCounts.set(child, cheersOf(child) - 1);
}

export function turnedOutward(child: SchoolChild, steps: ReadonlyArray<Step>): ReadonlyArray<Step> {
  return steps.map(({ turnInDegrees = 0, ...step }) => ({
    ...step,
    turnInDegrees: -child.toward * turnInDegrees,
  }));
}

function cheersOf(child: SchoolChild): number {
  return cheerCounts.get(child) ?? 0;
}

async function moveArm(
  child: SchoolChild,
  steps: ReadonlyArray<Step>,
  duration: number,
): Promise<void> {
  if (cheersOf(child) === 0) {
    await child.move('arm', turnedOutward(child, steps), duration, { easing: 'ease-in-out' });
  }
}

async function waveHand(child: SchoolChild): Promise<void> {
  const time = between(wave.lift);
  const count = Math.floor(between(wave.count));
  const beats = Array.from({ length: count }, () => [wave.turns.outward, wave.turns.inward]).flat();
  const shakes = [...beats, 0].map((turnInDegrees) => ({ turnInDegrees }));
  await child.move('tilt', [{ turnInDegrees: child.toward * wave.lean }], time);
  await moveArm(child, shakes, shakes.length * between(wave.beat));
  await child.move('tilt', [{}], time);
}

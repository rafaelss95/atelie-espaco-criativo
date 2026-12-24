import type { SchoolChild } from '#scripts/child';
import type { Range, Step } from '#scripts/child-poses';
import { between } from '#scripts/child-poses';

const CHEER_TIME = 1500;
const FLIGHT = 'cubic-bezier(0.2, 0.7, 0.5, 1)';
const LANDING = 'cubic-bezier(0.5, 0, 0.8, 0.5)';
const cheering = new WeakSet<SchoolChild>();
const jumps = [
  { easing: FLIGHT, height: 0.9, moment: 0.1, width: 1.06 },
  { downInPercent: -7, easing: LANDING, height: 1.02, moment: 0.27, width: 0.98 },
  { easing: FLIGHT, height: 0.93, moment: 0.43, width: 1.04 },
  { downInPercent: -5, easing: LANDING, height: 1.01, moment: 0.59, width: 0.99 },
  { height: 0.96, moment: 0.74, width: 1.02 },
  {},
] as const;
const hands = {
  left: {
    arms: ['left-arm', 'right-arm'],
    cheer: [
      { moment: 0.1, turnInDegrees: -12 },
      { moment: 0.27, turnInDegrees: 126 },
      { moment: 0.41, turnInDegrees: 104 },
      { moment: 0.55, turnInDegrees: 128 },
      { moment: 0.67, turnInDegrees: 108 },
      { moment: 0.78, turnInDegrees: 118 },
      {},
    ],
    lean: 4,
    lift: { high: 720, low: 600 },
    raised: 118,
    spread: 13,
  },
  right: {
    arms: ['right-arm'],
    cheer: [
      { moment: 0.1, turnInDegrees: 8 },
      { moment: 0.27, turnInDegrees: -16 },
      { moment: 0.41, turnInDegrees: 10 },
      { moment: 0.55, turnInDegrees: -16 },
      { moment: 0.67, turnInDegrees: 10 },
      { moment: 0.78, turnInDegrees: -10 },
      {},
    ],
    lean: -4,
    lift: { high: 340, low: 260 },
    raised: -4,
    spread: 11,
  },
} as const satisfies Record<string, Hand>;
const shake = { beat: { high: 210, low: 170 }, count: { high: 4, low: 2 } } as const;

export async function cheer(child: SchoolChild): Promise<void> {
  const { arms, cheer: raises } = handOf(child);
  cheering.add(child);
  await Promise.all([
    child.move('jump', jumps, CHEER_TIME),
    ...arms.map((arm) => child.move(arm, raises, CHEER_TIME)),
  ]);
  cheering.delete(child);
}

export async function waveHand(child: SchoolChild): Promise<void> {
  const { arms, lean, lift, raised, spread } = handOf(child);
  const [arm] = arms;
  const time = between(lift);
  const count = Math.floor(between(shake.count));
  const beats = Array.from({ length: count }, () => [raised + spread, raised - spread]).flat();
  const shakes = [...beats, raised].map((turnInDegrees) => ({ turnInDegrees }));
  await Promise.all([
    child.move('tilt', [{ turnInDegrees: lean }], time),
    moveArm(child, arm, [{ turnInDegrees: raised }], time),
  ]);
  await moveArm(child, arm, shakes, shakes.length * between(shake.beat));
  await Promise.all([child.move('tilt', [{}], time), moveArm(child, arm, [{}], time)]);
}

function handOf(child: SchoolChild): Hand {
  return child.toward > 0 ? hands.left : hands.right;
}

async function moveArm(
  child: SchoolChild,
  arm: string,
  steps: ReadonlyArray<Step>,
  duration: number,
): Promise<void> {
  if (!cheering.has(child)) {
    await child.move(arm, steps, duration, { easing: 'ease-in-out' });
  }
}

type Hand = {
  arms: readonly [string, ...string[]];
  cheer: ReadonlyArray<Step>;
  lean: number;
  lift: Range;
  raised: number;
  spread: number;
};

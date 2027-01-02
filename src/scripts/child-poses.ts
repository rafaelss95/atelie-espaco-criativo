export const restPose = {
  acrossInPercent: 0,
  downInPercent: 0,
  height: 1,
  opacity: 1,
  turnInDegrees: 0,
  width: 1,
} as const satisfies Pose;
export const gestureWeights = {
  brows: 1.5,
  hop: 1.5,
  lean: 1.5,
  nod: 1.5,
  stretch: 1.5,
  tilt: 2.5,
  wave: 2,
} as const;
export const SMOOTH = 'cubic-bezier(0.45, 0, 0.3, 1)';
const RECENT_SHARE = 0.35;
const HALF = 0.5;

export function between({ high, low }: Range): number {
  return low + Math.random() * (high - low);
}

export function draw<T extends string>(
  weights: Readonly<Record<T, number>>,
  recentNames: ReadonlyArray<T>,
): T | null {
  const [latest, previous] = recentNames;
  const options = namesOf(weights).flatMap((name) => {
    const weight = weights[name] * (name === previous ? RECENT_SHARE : 1);
    return name === latest ? [] : [{ name, weight }];
  });
  let totalWeight = 0;
  for (const { weight } of options) {
    totalWeight += weight;
  }
  let ticket = Math.random() * totalWeight;
  for (const { name, weight } of options) {
    ticket -= weight;
    if (ticket <= 0) {
      return name;
    }
  }
  return null;
}

export function isLucky(share: number): boolean {
  return Math.random() < share;
}

export function randomDirection(): number {
  return isLucky(HALF) ? 1 : -1;
}

export function toFrame({ easing, moment, ...pose }: Step): Keyframe {
  const { acrossInPercent, downInPercent, height, opacity, turnInDegrees, width } = {
    ...restPose,
    ...pose,
  };
  return {
    opacity,
    transform: `translate(${String(acrossInPercent)}%, ${String(downInPercent)}%) rotate(${String(turnInDegrees)}deg) scale(${String(width)}, ${String(height)})`,
    ...(easing != null && { easing }),
    ...(moment != null && { offset: moment }),
  };
}

function namesOf<T extends string>(weights: Readonly<Record<T, number>>): ReadonlyArray<T> {
  const names: T[] = [];
  for (const name in weights) {
    if (!Object.hasOwn(weights, name)) {
      continue;
    }
    names.push(name);
  }
  return names;
}

export type GestureName = keyof typeof gestureWeights;

export type GestureWeights = Readonly<Record<GestureName, number>>;

export type Pose = {
  acrossInPercent: number;
  downInPercent: number;
  height: number;
  opacity: number;
  turnInDegrees: number;
  width: number;
};

export type Range = { high: number; low: number };

export type Step = Partial<Pose> & StepTiming;

type StepTiming = { easing?: string; moment?: number };

import type { GestureMoves, SchoolChild } from '#scripts/child';
import type { GestureName, Range, Step } from '#scripts/child-poses';
import { between, isLucky, randomDirection } from '#scripts/child-poses';

const HALF = 0.5;
const energyRange: Range = { high: 1.15, low: 0.8 };
const easings = {
  leave: 'cubic-bezier(0.5, 0, 0.85, 0.7)',
  reach: 'cubic-bezier(0.15, 0.35, 0.4, 1)',
} as const;
const hop = {
  brows: { downInPercent: -0.8, moment: 0.5 },
  duration: { high: 860, low: 720 },
  height: -5.5,
  land: { height: 0.965, moment: 0.74, width: 1.02 },
  press: { easing: 'cubic-bezier(0.2, 0.6, 0.4, 1)', height: 0.955, moment: 0.24, width: 1.025 },
  rise: { easing: 'cubic-bezier(0.6, 0, 0.8, 0.5)', height: 1.01, moment: 0.5, width: 0.985 },
  tails: { back: 4, early: 2, high: 9 },
  tailsPace: 1.15,
} as const;
const lean = { back: 900, figure: 2, figureTime: 800, head: -3, headTime: 950 } as const;
const nod = { again: -0.2, down: 1.3, duration: { high: 1050, low: 700 }, turn: 1.5 } as const;
const pauses = {
  brows: { high: 1000, low: 400 },
  lean: { high: 1400, low: 400 },
  stretch: { high: 700, low: 200 },
  tilt: { high: 1600, low: 500 },
} as const satisfies Record<string, Range>;
const stretch = { height: 0.035, lift: { downInPercent: -1, moment: 0.5 } } as const;
const tilt = {
  angle: { high: 8, low: 5 },
  back: { high: 800, low: 600 },
  out: { high: 720, low: 520 },
  tails: 1,
} as const;
const times = {
  browsDown: 420,
  browsUp: 260,
  stretchBrows: 1500,
  stretchDown: 700,
  stretchUp: 560,
  tailsBack: 1200,
  tailsOut: 1300,
} as const;
const wave = {
  beat: { high: 225, low: 180 },
  count: { high: 4, low: 2 },
  fall: { high: 840, low: 700 },
  folded: { opacity: 0, width: 0.5 },
  lean: 5,
  middle: { left: 62, right: 80 },
  raised: 16,
  rise: { high: 800, low: 680 },
  spread: 9,
  spreadByEnergy: 4,
  tilt: { left: -28, right: -30 },
} as const;
export const gestures = {
  brows: async (child: SchoolChild): Promise<void> => {
    await child.move('brows', [{ downInPercent: -1 }], times.browsUp);
    await child.rest(pauses.brows);
    await child.move('brows', [{}], times.browsDown);
  },
  hop: async (child: SchoolChild): Promise<void> => {
    const energy = between(energyRange);
    const height = hop.height * energy;
    const duration = between(hop.duration);
    const across = child.toward * height * Math.sin(child.leanInRadians) * child.proportion;
    const tailsAt = (direction: number): ReadonlyArray<Step> => [
      { moment: 0.3, turnInDegrees: -hop.tails.early * direction },
      { moment: 0.58, turnInDegrees: hop.tails.high * energy * direction },
      { moment: 0.82, turnInDegrees: -hop.tails.back * direction },
      {},
    ];
    await Promise.all([
      child.move(
        'figure',
        [
          hop.press,
          {
            ...hop.rise,
            acrossInPercent: across,
            downInPercent: height * Math.cos(child.leanInRadians),
          },
          hop.land,
          {},
        ],
        duration,
      ),
      child.move('left-tail', tailsAt(1), duration * hop.tailsPace),
      child.move('right-tail', tailsAt(-1), duration * hop.tailsPace),
      child.move('brows', [hop.brows, {}], duration),
    ]);
  },
  lean: async (child: SchoolChild): Promise<void> => {
    const way = randomDirection() * between(energyRange);
    await Promise.all([
      child.move('figure', [{ turnInDegrees: way * lean.figure }], lean.figureTime),
      child.move('tilt', [{ turnInDegrees: way * lean.head }], lean.headTime),
    ]);
    await child.rest(pauses.lean);
    await Promise.all([
      child.move('figure', [{}], lean.back),
      child.move('tilt', [{}], lean.figureTime),
    ]);
  },
  nod: async (child: SchoolChild): Promise<void> => {
    const down = {
      downInPercent: nod.down * between(energyRange),
      turnInDegrees: child.toward * nod.turn,
    };
    const steps = isLucky(HALF) ? [down, {}] : [down, { downInPercent: nod.again }, down, {}];
    await child.move('tilt', steps, between(nod.duration), { easing: 'ease-in-out' });
  },
  stretch: async (child: SchoolChild): Promise<void> => {
    await Promise.all([
      child.move('brows', [stretch.lift, {}], times.stretchBrows),
      stretchBody(child, between(energyRange)),
    ]);
  },
  tilt: async (child: SchoolChild): Promise<void> => {
    const angle = randomDirection() * between(tilt.angle) * between(energyRange);
    await Promise.all([
      child.swingTails(-angle * tilt.tails, times.tailsOut),
      child.move('tilt', [{ turnInDegrees: angle }], between(tilt.out)),
    ]);
    await child.rest(pauses.tilt);
    await Promise.all([
      child.swingTails(angle * tilt.tails, times.tailsBack),
      child.move('tilt', [{}], between(tilt.back)),
    ]);
  },
  wave: async (child: SchoolChild): Promise<void> => {
    const { toward } = child;
    const energy = between(energyRange);
    const side = toward > 0 ? 'left' : 'right';
    const folded = { ...wave.folded, turnInDegrees: toward * wave.tilt[side] };
    const lifted = { height: 0.5, turnInDegrees: toward * wave.middle[side] };
    const raised = { turnInDegrees: toward * wave.raised };
    const { leave, reach } = easings;
    child.place('raised-arm', folded);
    const rise = between(wave.rise);
    await Promise.all([
      child.move('tilt', [{ turnInDegrees: toward * wave.lean * energy }], rise),
      child.move(
        'arm',
        [
          { ...lifted, moment: 0.46 },
          { ...lifted, moment: 0.5, opacity: 0 },
          { ...lifted, opacity: 0 },
        ],
        rise,
        { startEasing: leave },
      ),
      child.move(
        'raised-arm',
        [
          { ...folded, moment: 0.42 },
          { ...folded, easing: reach, moment: 0.46, opacity: 1 },
          raised,
        ],
        rise,
      ),
    ]);
    await shakeHand(child, energy);
    const fall = between(wave.fall);
    await Promise.all([
      child.move('tilt', [{}], fall),
      child.move(
        'raised-arm',
        [{ ...folded, moment: 0.46, opacity: 1 }, { ...folded, moment: 0.5 }, folded],
        fall,
        { startEasing: leave },
      ),
      child.move(
        'arm',
        [{ ...lifted, moment: 0.42, opacity: 0 }, { ...lifted, easing: reach, moment: 0.46 }, {}],
        fall,
      ),
    ]);
  },
} as const satisfies Gestures;

async function shakeHand(child: SchoolChild, energy: number): Promise<void> {
  const spread = wave.spread + wave.spreadByEnergy * energy;
  const count = Math.floor(between(wave.count));
  const beats = Array.from({ length: count }, () => [spread, -spread]).flat();
  const steps = [...beats, 0].map((turn) => ({
    turnInDegrees: child.toward * (wave.raised + turn),
  }));
  await child.move('raised-arm', steps, steps.length * between(wave.beat), {
    easing: 'ease-in-out',
  });
}

async function stretchBody(child: SchoolChild, energy: number): Promise<void> {
  await child.move(
    'figure',
    [{ height: 1 + stretch.height * energy, width: 0.985 }],
    times.stretchUp,
  );
  await child.rest(pauses.stretch);
  await child.move('figure', [{ height: 0.985, moment: 0.6, width: 1.012 }, {}], times.stretchDown);
}

export type Gestures = Readonly<Record<GestureName, GestureMoves>>;

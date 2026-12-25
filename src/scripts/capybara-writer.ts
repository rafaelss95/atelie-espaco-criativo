import type { CapybaraFigure, CapybaraPose, Spot } from '#scripts/capybara-figure';
import type { NameLine, Stroke } from '#scripts/name-line';
import { pencilPoint } from '#scripts/capybara-figure';
import { between } from '#scripts/child-poses';
import { arcOf, evenly, mix, smoothly, Tweens } from '#scripts/tweens';
import { nameSheet } from '#source/written-names';

const blink = { duration: 160, lid: 0.92, pause: { high: 4200, low: 1600 } } as const;
const breath = { depth: 0.006, time: 480 } as const;
const carrying = {
  letter: { duration: 230, hop: 9, lift: 14 },
  stroke: { duration: 140, hop: 0, lift: 8 },
} as const satisfies Record<string, Carry>;
const cheer = {
  crouch: { depth: 0.05, duration: 90 },
  gaze: { headTurn: -5, lean: -2 },
  jump: { duration: 330, height: 26, stretch: -0.03 },
  jumps: 2,
  landing: 110,
  pause: 700,
  tail: { swing: 14, time: 55 },
} as const;
const ending = {
  away: { duration: 420, hop: 12, lift: 26 },
  gap: 52,
  look: { headTurn: 7, lean: 0 },
  pauseAfter: 900,
  pauseBefore: 420,
  rise: 6,
} as const;
const EVEN_SHARE = 0.4;
const GAZE_TIME = 110;
const HALF = 0.5;
const rubbing = {
  back: { duration: 420, hop: 0, lift: 24 },
  duration: 1500,
  edge: { after: 6, before: 14 },
  hop: { count: 5, height: 5 },
  middle: 60,
  reach: 10,
  stroke: { across: 5, count: 11, down: 24 },
  turn: { duration: 460, hop: 0, lift: 30 },
} as const;
const start = { across: 4, headTurn: 2, rise: 12 } as const;
const straight = { headTurn: 0, lean: 0 } as const;
const thinking = { gaze: { headTurn: -5, lean: 0 }, pause: 650 } as const;
const watching = {
  headTurn: { base: 4, perRise: 0.03, perStep: 0.09 },
  lean: { base: 0, perRise: 0.035, perStep: 0.05 },
} as const;
const welcome = { pause: 350 } as const;
const writing = { pace: 3.1, shortest: 90 } as const;

export class CapybaraWriter {
  private aim: Gaze = { headTurn: start.headTurn, lean: 0 };
  private blinkIn: number = blink.pause.low;
  private bounce = 0;
  private readonly figure: CapybaraFigure;
  private readonly pose: CapybaraPose;
  private readonly signal: AbortSignal;
  private time = 0;
  private readonly tweens: Tweens;

  public constructor(figure: CapybaraFigure, name: NameLine, signal: AbortSignal) {
    this.figure = figure;
    this.pose = startPose(name);
    this.signal = signal;
    this.tweens = new Tweens(signal, (elapsed) => {
      this.live(elapsed);
    });
  }

  public async writeOften(names: ReadonlyArray<NameLine>): Promise<void> {
    await this.tweens.rest(welcome.pause);
    while (!this.signal.aborted) {
      for (const name of names) {
        name.clear();
        await this.write(name);
        await this.celebrate(name);
        await this.erase(name);
        name.hide();
      }
    }
  }

  private async carry(nib: Spot, walk: number, { duration, hop, lift }: Carry): Promise<void> {
    const { pose } = this;
    const from = { nib: pose.nib, walk: pose.walk };
    await this.tweens.play(duration, (share) => {
      const arc = arcOf(share);
      pose.walk = mix(from.walk, walk, share);
      pose.hop = hop * arc;
      pose.nib = {
        across: mix(from.nib.across, nib.across, share),
        down: mix(from.nib.down, nib.down, share) - lift * arc,
      };
      this.watch();
    });
  }

  private async celebrate(name: NameLine): Promise<void> {
    const { away, gap, look, pauseAfter, pauseBefore, rise } = ending;
    const { pose } = this;
    const walk = name.spotAt(name.width, nameSheet.baseline).across - pencilPoint.across + gap;
    const nib = { across: walk + pencilPoint.across, down: pencilPoint.down - rise };
    await this.carry(nib, walk, away);
    this.aim = look;
    await this.tweens.rest(pauseBefore);
    this.aim = cheer.gaze;
    pose.isHappy = true;
    for (let jump = 0; jump < cheer.jumps; jump += 1) {
      await this.jump();
    }
    await this.tweens.rest(cheer.pause);
    this.aim = straight;
    pose.isHappy = false;
    await this.tweens.rest(pauseAfter);
  }

  private async erase(name: NameLine): Promise<void> {
    const { back, duration, edge, hop, middle, reach, stroke, turn } = rubbing;
    const { pose } = this;
    const from = name.spotAt(name.width + edge.after, middle);
    const to = name.spotAt(-edge.before, middle);
    const walk = { from: from.across - pencilPoint.across - reach, to: walkTo(name, 0) };
    await Promise.all([this.spin(1, turn.duration), this.carry(from, walk.from, turn)]);
    await this.tweens.play(
      duration,
      (share) => {
        const swing = Math.sin(share * Math.PI * stroke.count);
        const across = mix(from.across, to.across, share);
        pose.walk = mix(walk.from, walk.to, share);
        pose.hop = Math.abs(Math.sin(share * Math.PI * hop.count)) * hop.height;
        pose.nib = {
          across: across + swing * stroke.across,
          down: from.down - swing * stroke.down,
        };
        name.eraseFrom(across);
        this.watch();
      },
      steadily,
    );
    const { nib } = startPose(name);
    await Promise.all([this.spin(0, back.duration), this.carry(nib, walk.to, back)]);
    this.aim = thinking.gaze;
    await this.tweens.rest(thinking.pause);
  }

  private async jump(): Promise<void> {
    const { crouch, jump, landing } = cheer;
    const { pose } = this;
    const { down } = pose.nib;
    await this.tweens.play(crouch.duration, (share) => {
      this.bounce = crouch.depth * share;
    });
    await this.tweens.play(
      jump.duration,
      (share) => {
        const arc = arcOf(share);
        pose.hop = jump.height * arc;
        pose.nib = { ...pose.nib, down: down - pose.hop };
        this.bounce = mix(crouch.depth, 0, share) + jump.stretch * arc;
      },
      evenly,
    );
    await this.tweens.play(
      landing,
      (share) => {
        this.bounce = crouch.depth * arcOf(share);
      },
      evenly,
    );
  }

  private live(elapsed: number): void {
    const { aim, pose } = this;
    this.time += elapsed;
    this.blinkIn -= elapsed;
    if (this.blinkIn < -blink.duration) {
      this.blinkIn = between(blink.pause);
    }
    const share = 1 - Math.exp(-elapsed / GAZE_TIME);
    pose.blink = this.blinkIn < 0 ? blink.lid * arcOf(-this.blinkIn / blink.duration) : 0;
    pose.headTurn = mix(pose.headTurn, aim.headTurn, share);
    pose.lean = mix(pose.lean, aim.lean, share);
    pose.squash = this.bounce + breath.depth * Math.sin(this.time / breath.time);
    pose.tailTurn = pose.isHappy ? cheer.tail.swing * Math.sin(this.time / cheer.tail.time) : 0;
    this.figure.draw(pose);
  }

  private async spin(spin: number, duration: number): Promise<void> {
    const { pose } = this;
    const from = pose.spin;
    await this.tweens.play(duration, (share) => {
      pose.spin = mix(from, spin, share);
    });
  }

  private watch(): void {
    const { nib, walk } = this.pose;
    const step = nib.across - walk - pencilPoint.across;
    const rise = nib.down - pencilPoint.down;
    const { headTurn, lean } = watching;
    this.aim = {
      headTurn: headTurn.base + step * headTurn.perStep + rise * headTurn.perRise,
      lean: lean.base + step * lean.perStep + rise * lean.perRise,
    };
  }

  private async write(name: NameLine): Promise<void> {
    for (const [index, strokes] of name.letters.entries()) {
      const walk = walkTo(name, index);
      const [first] = strokes;
      for (const stroke of strokes) {
        const manner = stroke === first ? carrying.letter : carrying.stroke;
        await this.carry(name.spotOf(stroke, 0), walk, manner);
        await this.writeStroke(name, stroke);
      }
    }
  }

  private async writeStroke(name: NameLine, stroke: Stroke): Promise<void> {
    await this.tweens.play(
      Math.max(stroke.length * writing.pace, writing.shortest),
      (share) => {
        this.pose.nib = name.spotOf(stroke, share);
        name.reveal(stroke, share);
        this.watch();
      },
      steadily,
    );
  }
}

export function startPose(name: NameLine): CapybaraPose {
  const [first] = name.letters.flat();
  const { across, down } = first == null ? pencilPoint : name.spotOf(first, 0);
  return {
    blink: 0,
    headTurn: start.headTurn,
    hop: 0,
    isHappy: false,
    lean: 0,
    nib: { across: across + start.across, down: down - start.rise },
    spin: 0,
    squash: 0,
    tailTurn: 0,
    walk: walkTo(name, 0),
  };
}

function steadily(share: number): number {
  return mix(smoothly(share), share, EVEN_SHARE);
}

function walkTo(name: NameLine, index: number): number {
  const spots = (name.letters[index] ?? []).flatMap((stroke) =>
    [0, HALF, 1].map((share) => name.spotOf(stroke, share).across),
  );
  return mix(Math.min(...spots), Math.max(...spots), HALF) - pencilPoint.across;
}

type Carry = { duration: number; hop: number; lift: number };

type Gaze = { headTurn: number; lean: number };

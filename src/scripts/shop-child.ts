import type { GestureName, GestureWeights, Pose, Range, Step } from '#shop/shop-child-poses.ts';
import { between, draw, isLucky, restPose, SMOOTH, toFrame } from '#shop/shop-child-poses.ts';

const blink = {
  closed: { height: 0.08 },
  duration: { high: 240, low: 170 },
  pause: { high: 4800, low: 1200 },
  repeatShare: 0.22,
} as const;
const gaze = {
  blinkShare: 0.4,
  duration: { high: 560, low: 320 },
  pause: { high: 3200, low: 1100 },
  weights: { away: 2, down: 1, friend: 3, front: 2.5, up: 1 },
} as const;
const gazeRanges = {
  aside: { high: 0.3, low: -0.3 },
  downward: { high: 0.5, low: 0 },
  friendly: { high: 0.1, low: -0.3 },
  upward: { high: 0.6, low: -0.6 },
} as const satisfies Record<string, Range>;
const reach = {
  brows: 0.25,
  eyes: { across: 1.5, down: 0.6 },
  face: { across: 1.9, down: 0.8 },
  glints: { down: 1.3, left: 2.5, right: 0.4, up: 0.27 },
  look: { across: 0.8, down: 0.3, turn: 2.2 },
  tails: -2.5,
} as const;
const pace = { eyes: 0.7, look: 1.5, tails: 1.9 } as const;
const REPLY_SHARE = 0.5;
const speech = {
  beat: { high: 150, low: 100 },
  beats: { high: 13, low: 7 },
  height: { high: 1.55, low: 1.15 },
  hush: { height: 0.6, width: 1.04 },
  width: { high: 0.98, low: 0.82 },
} as const;
const tailSteps = { back: 0.75, backShare: -0.4, out: 0.45 } as const;

export class SchoolChild {
  public readonly leanInRadians: number;
  public readonly proportion: number;
  public readonly toward: number;
  private gesture: GestureName | null = null;
  private isBlinking = false;
  private isInvited = false;
  private readonly poses = new Map<string, Pose>();
  private recent: ReadonlyArray<GestureName> = [];
  private readonly root: HTMLElement;
  private readonly signal: AbortSignal;
  private readonly waitForScreen: () => Promise<void>;

  public constructor({ leanInRadians, root, signal, waitForScreen }: SchoolChildParts) {
    this.leanInRadians = leanInRadians;
    this.root = root;
    this.signal = signal;
    this.toward = root.dataset.side === 'left' ? 1 : -1;
    this.waitForScreen = waitForScreen;
    const { offsetHeight, offsetWidth } = root;
    this.proportion = offsetHeight / offsetWidth;
  }

  public async blinkOften(): Promise<void> {
    while (!this.signal.aborted) {
      await this.rest(blink.pause);
      await this.blinkOnce();
      if (isLucky(blink.repeatShare)) {
        await this.blinkOnce();
      }
    }
  }

  public chooseGesture(
    friend: SchoolChild | undefined,
    weights: GestureWeights,
  ): GestureName | null {
    const name = this.isInvited ? 'wave' : draw(weights, this.recent);
    this.isInvited = false;
    return name !== 'wave' && friend?.gesture === name ? null : name;
  }

  public greet(): void {
    this.isInvited = true;
  }

  public invite(): void {
    const [latest] = this.recent;
    this.isInvited = latest !== 'wave' && this.gesture !== 'wave' && isLucky(REPLY_SHARE);
  }

  public async look(across: number, down: number): Promise<void> {
    const duration = between(gaze.duration);
    const { eyes, face, glints, look } = reach;
    await Promise.all([
      isLucky(gaze.blinkShare) ? this.blinkOnce() : null,
      this.move(
        'eyes',
        [{ acrossInPercent: across * eyes.across, downInPercent: down * eyes.down }],
        duration * pace.eyes,
      ),
      this.move(
        'glints',
        [
          {
            acrossInPercent: across * (across > 0 ? glints.right : glints.left),
            downInPercent: down * (down > 0 ? glints.down : glints.up),
          },
        ],
        duration * pace.eyes,
      ),
      this.move(
        'face',
        [{ acrossInPercent: across * face.across, downInPercent: down * face.down }],
        duration,
      ),
      this.move('brows', [{ downInPercent: down * reach.brows }], duration),
      this.move(
        'look',
        [
          {
            acrossInPercent: across * look.across,
            downInPercent: down * look.down,
            turnInDegrees: across * look.turn,
          },
        ],
        duration * pace.look,
      ),
      this.swingTails(across * reach.tails, duration * pace.tails),
    ]);
  }

  public async lookAround(): Promise<void> {
    let latest: GazeName | null = null;
    while (!this.signal.aborted) {
      const spots = {
        away: { across: -this.toward, down: between(gazeRanges.aside) },
        down: { across: this.toward * between(gazeRanges.downward), down: 1 },
        friend: { across: this.toward, down: between(gazeRanges.friendly) },
        front: { across: 0, down: 0 },
        up: { across: between(gazeRanges.upward), down: -1 },
      } as const satisfies Record<GazeName, GazeSpot>;
      latest = draw(gaze.weights, latest == null ? [] : [latest]);
      const { across, down } = spots[latest ?? 'front'];
      await this.look(across, down);
      await this.rest(gaze.pause);
    }
  }

  public async move(
    name: string,
    steps: ReadonlyArray<Step>,
    duration: number,
    { easing = SMOOTH, startEasing = easing }: MoveEasing = {},
  ): Promise<void> {
    this.signal.throwIfAborted();
    const start = this.poses.get(name) ?? restPose;
    const last = steps.at(-1) ?? restPose;
    this.poses.set(name, { ...restPose, ...last });
    const { opacity, transform } = toFrame({ ...last });
    const animations = this.partsOf(name).map((element) => {
      const now = getComputedStyle(element);
      const from =
        element.getAnimations().length > 0
          ? { opacity: now.opacity, transform: now.transform }
          : toFrame(start);
      const animation = element.animate(
        [{ ...from, easing: startEasing }, ...steps.map((step) => toFrame({ easing, ...step }))],
        { duration },
      );
      element.style.setProperty('opacity', String(opacity));
      element.style.setProperty('transform', String(transform));
      return animation;
    });
    await Promise.allSettled(animations.map(({ finished }) => finished));
    this.signal.throwIfAborted();
  }

  public async perform(name: GestureName, moves: GestureMoves): Promise<void> {
    this.gesture = name;
    this.recent = [name, ...this.recent.slice(0, 1)];
    await moves(this);
    this.gesture = null;
  }

  public place(name: string, step: Step): void {
    this.poses.set(name, { ...restPose, ...step });
  }

  public async rest(pause: Range): Promise<void> {
    const { promise, resolve } = Promise.withResolvers<null>();
    globalThis.setTimeout(() => {
      resolve(null);
    }, between(pause));
    await promise;
    await this.waitForScreen();
    this.signal.throwIfAborted();
  }

  public settle(): void {
    for (const element of this.root.querySelectorAll<HTMLElement>('[data-pose]')) {
      for (const animation of element.getAnimations()) {
        animation.cancel();
      }
      element.style.removeProperty('opacity');
      element.style.removeProperty('transform');
    }
  }

  public async swingTails(turnInDegrees: number, duration: number): Promise<void> {
    const steps = [
      { moment: tailSteps.out, turnInDegrees },
      { moment: tailSteps.back, turnInDegrees: turnInDegrees * tailSteps.backShare },
      {},
    ];
    await Promise.all(['left-tail', 'right-tail'].map((tail) => this.move(tail, steps, duration)));
  }

  public async talk(): Promise<void> {
    const count = Math.floor(between(speech.beats));
    const steps = Array.from({ length: count }, () => [
      { height: between(speech.height), width: between(speech.width) },
      speech.hush,
    ]).flat();
    await this.move('mouth', [...steps, {}], steps.length * between(speech.beat), {
      easing: 'ease-in-out',
    });
  }

  private async blinkOnce(): Promise<void> {
    if (this.isBlinking) {
      return;
    }
    this.isBlinking = true;
    const { closed, duration } = blink;
    const steps = [{ ...closed, moment: 0.4 }, { ...closed, moment: 0.52 }, {}];
    await this.move('lids', steps, between(duration), { easing: 'ease-in-out' });
    this.isBlinking = false;
  }

  private partsOf(name: string): HTMLElement[] {
    return [...this.root.querySelectorAll<HTMLElement>(`[data-pose="${name}"]`)];
  }
}

type GazeName = keyof typeof gaze.weights;

type GazeSpot = { across: number; down: number };

type GestureMoves = (child: SchoolChild) => Promise<void>;

type MoveEasing = { easing?: string; startEasing?: string };

type SchoolChildParts = {
  leanInRadians: number;
  root: HTMLElement;
  signal: AbortSignal;
  waitForScreen: () => Promise<void>;
};

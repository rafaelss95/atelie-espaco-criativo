const HALF_TURN = 180;
const arm = { across: 74.4, down: 12.8 } as const;
const feet = { across: 165, down: 385 } as const;
const forearm = { length: 57, start: { across: 228, down: 232 } } as const;
const home = { across: 0, down: 0 } as const;
const paw = {
  fromHand: { across: 53.6, down: 29.95 },
  place: { across: 266, down: 273.75 },
  turnShare: 0.6,
} as const;
const pencil = {
  eraserReach: 205,
  point: { across: 349.9, down: 464.4 },
  pointReach: 260,
  tilt: { base: -31.93, perRise: 0.08, perStep: -0.12 },
} as const;
const shoulder = { across: 138, down: 231 } as const;
const WHOLE_IN_PERCENT = 100;
export const drawing = { width: 398 } as const;
export const pencilPoint = pencil.point;

export class CapybaraFigure {
  public readonly root: HTMLElement;
  private readonly layers: ReadonlyMap<string, HTMLElement>;

  public constructor(root: HTMLElement) {
    this.root = root;
    const layers = [...root.querySelectorAll<HTMLElement>('[data-pose]')];
    this.layers = new Map(layers.map((layer) => [layer.dataset.pose ?? '', layer]));
  }

  public draw(pose: CapybaraPose): void {
    for (const [name, transform] of Object.entries(transformsOf(pose))) {
      this.layers.get(name)?.style.setProperty('transform', transform);
    }
  }

  public settle(): void {
    for (const layer of this.layers.values()) {
      layer.style.removeProperty('transform');
    }
  }
}

function armTransform(hand: Spot): string {
  const across = hand.across - shoulder.across;
  const down = hand.down - shoulder.down;
  const distance = Math.hypot(across, down);
  const lift = Math.asin(Math.min(arm.down / distance, 1));
  const reach = distance * Math.cos(lift);
  const turn = Math.atan2(down, across) - lift;
  return `rotate(${String(turn)}rad) scaleX(${String(reach / arm.across)})`;
}

function beyond({ across, down }: Spot, angle: number, distance: number): Spot {
  const turn = toRadians(angle);
  return { across: across + Math.sin(turn) * distance, down: down - Math.cos(turn) * distance };
}

function forearmTransform(end: Spot): string {
  const across = end.across - forearm.start.across;
  const down = end.down - forearm.start.down;
  const stretch = Math.hypot(across, down) / forearm.length;
  return `rotate(${String(Math.atan2(down, across))}rad) scaleX(${String(stretch)})`;
}

function moved(from: Spot, to: Spot): string {
  const share = WHOLE_IN_PERCENT / drawing.width;
  const across = (to.across - from.across) * share;
  const down = (to.down - from.down) * share;
  return `translate(${String(across)}cqw, ${String(down)}cqw)`;
}

function rotated(spot: Spot, angle: number, center: Spot): Spot {
  const turn = toRadians(angle);
  const across = spot.across - center.across;
  const down = spot.down - center.down;
  return {
    across: center.across + across * Math.cos(turn) - down * Math.sin(turn),
    down: center.down + across * Math.sin(turn) + down * Math.cos(turn),
  };
}

function toRadians(angle: number): number {
  return (angle / HALF_TURN) * Math.PI;
}

function transformsOf(pose: CapybaraPose): Record<string, string> {
  const { blink, headTurn, hop, isHappy, lean, nib, spin, squash, tailTurn, walk } = pose;
  const { base, perRise, perStep } = pencil.tilt;
  const target = { across: nib.across - walk, down: nib.down + hop };
  const turn =
    (target.across - pencil.point.across) * perStep +
    (target.down - pencil.point.down) * perRise -
    lean;
  const hand = beyond(rotated(target, -lean, feet), base + turn, pencil.pointReach);
  const angle = base + turn + HALF_TURN * spin;
  const reach = pencil.pointReach + (pencil.eraserReach - pencil.pointReach) * spin;
  const point = beyond(hand, angle, -reach);
  const pawSpot = rotated(
    { across: hand.across + paw.fromHand.across, down: hand.down + paw.fromHand.down },
    turn,
    hand,
  );
  return {
    arm: armTransform(hand),
    eye: `scaleY(${String(isHappy ? 0 : 1 - blink)})`,
    forearm: forearmTransform(pawSpot),
    'happy-eye': `scaleY(${isHappy ? '1' : '0'})`,
    head: `rotate(${String(headTurn)}deg)`,
    lean: `rotate(${String(lean)}deg) scale(${String(1 + squash)}, ${String(1 - squash)})`,
    paw: `${moved(paw.place, pawSpot)} rotate(${String(turn * paw.turnShare)}deg)`,
    pencil: `${moved(pencil.point, point)} rotate(${String(angle)}deg)`,
    tail: `rotate(${String(tailTurn)}deg)`,
    whole: moved(home, { across: walk, down: -hop }),
  };
}

export type CapybaraPose = {
  blink: number;
  headTurn: number;
  hop: number;
  isHappy: boolean;
  lean: number;
  nib: Spot;
  spin: number;
  squash: number;
  tailTurn: number;
  walk: number;
};

export type Spot = { across: number; down: number };

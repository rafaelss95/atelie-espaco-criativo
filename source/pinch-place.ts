const HALF_RATIO = 0.5;
const LARGEST_SCALE = 4;
const SMALLEST_SPREAD_IN_PIXELS = 1;
export const wholePlace: PinchPlace = { left: 0, scale: 1, top: 0 };

export function gripOf([first, second]: ReadonlyArray<FingerPoint>): Grip {
  const start = first ?? { left: 0, top: 0 };
  const end = second ?? start;
  const spread = Math.hypot(start.left - end.left, start.top - end.top);
  return {
    left: (start.left + end.left) * HALF_RATIO,
    spread: Math.max(SMALLEST_SPREAD_IN_PIXELS, spread),
    top: (start.top + end.top) * HALF_RATIO,
  };
}

export function pinchedPlace(place: PinchPlace, { from, to }: Pinch, frame: Frame): PinchPlace {
  const wanted = (place.scale * to.spread) / from.spread;
  const scale = Math.min(LARGEST_SCALE, Math.max(1, wanted));
  const growth = scale / place.scale;
  const farthest = (scale - 1) * HALF_RATIO;
  const start = shareOf(from, frame);
  const end = shareOf(to, frame);
  return {
    left: within(farthest, end.left - growth * (start.left - place.left)),
    scale,
    top: within(farthest, end.top - growth * (start.top - place.top)),
  };
}

function shareOf({ left, top }: FingerPoint, frame: Frame): FingerPoint {
  return {
    left: (left - frame.left) / frame.width - HALF_RATIO,
    top: (top - frame.top) / frame.height - HALF_RATIO,
  };
}

function within(farthest: number, distance: number): number {
  return Math.min(farthest, Math.max(-farthest, distance));
}

export type FingerPoint = { left: number; top: number };

type Frame = { height: number; left: number; top: number; width: number };

type Grip = { left: number; spread: number; top: number };

type Pinch = { from: Grip; to: Grip };

export type PinchPlace = { left: number; scale: number; top: number };

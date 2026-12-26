const HALF = 0.5;
const HOVER_ZOOM = 2;
const LARGEST_THING_ZOOM = 3;
const LARGEST_ZOOM = 4;
const ROOM_AROUND = 1.15;
const SMALLEST_THING_ZOOM = 1.2;
const SMALLEST_ZOOM = 1.1;
export const wholeView: DeskView = { left: 0, top: 0, zoom: 1 };

export function gripOf(points: ReadonlyArray<Point>): Grip {
  const lefts = points.map(({ left }) => left);
  const tops = points.map(({ top }) => top);
  const [first, second = first] = points;
  const distance =
    first == null || second == null
      ? 0
      : Math.hypot(first.left - second.left, first.top - second.top);
  return { distance, left: middleOf(lefts), top: middleOf(tops) };
}

export function hoveredView(
  { left, top }: Point,
  { height, shownHeight, width }: DeskSize,
): DeskView {
  return {
    left: left * (width - width * HOVER_ZOOM),
    top: top * (shownHeight - height * HOVER_ZOOM),
    zoom: HOVER_ZOOM,
  };
}

export function isAlmostWhole({ zoom }: DeskView): boolean {
  return zoom < SMALLEST_ZOOM;
}

export function meetsDesk(points: ReadonlyArray<Point>, { height, width }: FrameSize): boolean {
  const lefts = points.map(({ left }) => left);
  const tops = points.map(({ top }) => top);
  return (
    Math.min(...lefts) <= width &&
    Math.max(...lefts) >= 0 &&
    Math.min(...tops) <= height &&
    Math.max(...tops) >= 0
  );
}

export function pinchedView(
  { grip, view }: Hold,
  { distance, left, top }: Grip,
  size: DeskSize,
): DeskView {
  const growth = grip.distance === 0 ? 1 : distance / grip.distance;
  const zoom = between(view.zoom * growth, 1, LARGEST_ZOOM);
  const held = {
    left: (grip.left - view.left) / view.zoom,
    top: (grip.top - view.top) / view.zoom,
  };
  return viewInside({ left: left - held.left * zoom, top: top - held.top * zoom, zoom }, size);
}

export function resizedView({ left, top, zoom }: DeskView, growth: number): DeskView {
  return { left: left * growth, top: top * growth, zoom };
}

export function viewAround(boxes: ReadonlyArray<Box>, size: DeskSize): DeskView {
  const left = Math.min(...boxes.map((box) => box.left));
  const right = Math.max(...boxes.map((box) => box.right));
  const top = Math.min(...boxes.map((box) => box.top));
  const bottom = Math.max(...boxes.map((box) => box.bottom));
  const fitting = Math.min(size.width / (right - left), size.shownHeight / (bottom - top));
  const zoom = between(fitting / ROOM_AROUND, SMALLEST_THING_ZOOM, LARGEST_THING_ZOOM);
  return viewInside(
    {
      left: size.width * HALF - middleOf([left, right]) * zoom,
      top: size.shownHeight * HALF - middleOf([top, bottom]) * zoom,
      zoom,
    },
    size,
  );
}

export function viewInside(
  { left, top, zoom }: DeskView,
  { height, shownHeight, width }: DeskSize,
): DeskView {
  const hiddenFoot = Math.max(0, height - shownHeight);
  const reach = Math.min(1, (zoom - 1) / (SMALLEST_THING_ZOOM - 1));
  const lowest = shownHeight - height * zoom + hiddenFoot * (1 - reach);
  return {
    left: between(left, width - width * zoom, 0),
    top: between(top, Math.min(0, lowest), 0),
    zoom,
  };
}

function between(value: number, smallest: number, largest: number): number {
  return Math.min(largest, Math.max(smallest, value));
}

function middleOf(values: ReadonlyArray<number>): number {
  let total = 0;
  for (const value of values) {
    total += value;
  }
  return total / values.length;
}

export type Box = { bottom: number; left: number; right: number; top: number };

export type DeskSize = { height: number; shownHeight: number; width: number };

export type DeskView = { left: number; top: number; zoom: number };

export type FrameSize = { height: number; width: number };

export type Grip = { distance: number; left: number; top: number };

export type Hold = { grip: Grip; view: DeskView };

export type Point = { left: number; top: number };

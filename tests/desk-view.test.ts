import { expect, test } from 'vitest';
import {
  gripOf,
  isAlmostWhole,
  pinchedView,
  resizedView,
  viewAround,
  viewInside,
  wholeView,
} from '#source/desk-view';

const GROWTH = 1.5;
const HALF = 0.5;
const middleOfTwo = { left: 200, top: 170 };
const size = { height: 416, shownHeight: 320, width: 400 };

test('a thing near an edge comes near without showing past the picture', () => {
  const view = viewAround([{ bottom: 60, left: 0, right: 100, top: 20 }], size);
  expect(view).toEqual({ left: 0, top: 0, zoom: 3 });
});

test('a thing in the middle stays in the middle', () => {
  const { left, top, zoom } = viewAround(
    [
      { bottom: 200, left: 100, right: 160, top: 120 },
      { bottom: 220, left: 200, right: 300, top: 140 },
    ],
    size,
  );
  expect(zoom).toBeGreaterThan(1);
  expect(left + middleOfTwo.left * zoom).toBeCloseTo(size.width * HALF);
  expect(top + middleOfTwo.top * zoom).toBeCloseTo(size.shownHeight * HALF);
});

test('things as wide as the picture still grow', () => {
  const { zoom } = viewAround([{ bottom: 400, left: 0, right: 400, top: 200 }], size);
  expect(zoom).toBeGreaterThan(1);
});

test('two fingers enlarge what is between them', () => {
  const grip = gripOf([
    { left: 180, top: 150 },
    { left: 220, top: 150 },
  ]);
  const view = pinchedView(
    { grip, view: wholeView },
    gripOf([
      { left: 160, top: 150 },
      { left: 240, top: 150 },
    ]),
    size,
  );
  expect(view).toEqual({ left: -200, top: -150, zoom: 2 });
});

test('one finger moves the picture and keeps its size', () => {
  const view = { left: -200, top: -150, zoom: 2 };
  const hold = { grip: gripOf([{ left: 100, top: 100 }]), view };
  expect(pinchedView(hold, gripOf([{ left: 130, top: 90 }]), size)).toEqual({
    left: -170,
    top: -160,
    zoom: 2,
  });
});

test('fingers that close stop at the whole picture', () => {
  const grip = gripOf([
    { left: 0, top: 0 },
    { left: 400, top: 0 },
  ]);
  const near = { left: -200, top: 0, zoom: 2 };
  const view = pinchedView(
    { grip, view: near },
    gripOf([
      { left: 190, top: 0 },
      { left: 210, top: 0 },
    ]),
    size,
  );
  expect(view.zoom).toBe(1);
  expect(isAlmostWhole(view)).toBe(true);
  expect(isAlmostWhole(near)).toBe(false);
});

test('a view keeps its place when the picture grows', () => {
  expect(resizedView({ left: -200, top: -150, zoom: 2 }, GROWTH)).toEqual({
    left: -300,
    top: -225,
    zoom: 2,
  });
});

test('a picture shorter than its frame stays at the top', () => {
  const view = viewInside({ left: 0, top: 30, zoom: 1 }, { ...size, shownHeight: 500 });
  expect(view.top).toBe(0);
});

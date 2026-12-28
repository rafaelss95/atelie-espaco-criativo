import { expect, test } from 'vitest';
import { gripOf, pinchedPlace, wholePlace } from '#source/pinch-place';

const LARGEST_SCALE = 4;
const MOVED_SHARE = 0.1;
const frame = { height: 400, left: 100, top: 50, width: 200 };
const middle = { left: 200, top: 250 };

test('two fingers hold the point between them', () => {
  const grip = gripOf([
    { left: 10, top: 20 },
    { left: 40, top: 60 },
  ]);
  expect(grip).toStrictEqual({ left: 25, spread: 50, top: 40 });
});

test('one finger holds its own point, and no finger never divides by zero', () => {
  expect(gripOf([{ left: 10, top: 20 }])).toStrictEqual({ left: 10, spread: 1, top: 20 });
  expect(gripOf([])).toStrictEqual({ left: 0, spread: 1, top: 0 });
});

test('fingers that spread around the middle leave the middle where it is', () => {
  const pinch = { from: { ...middle, spread: 50 }, to: { ...middle, spread: 100 } };
  expect(pinchedPlace(wholePlace, pinch, frame)).toStrictEqual({ left: 0, scale: 2, top: 0 });
});

test('the point between the fingers stays under them', () => {
  const corner = { left: 150, top: 150 };
  const pinch = { from: { ...corner, spread: 50 }, to: { ...corner, spread: 100 } };
  expect(pinchedPlace(wholePlace, pinch, frame)).toStrictEqual({ left: 0.25, scale: 2, top: 0.25 });
});

test('one finger moves the photo that grew and never past its edge', () => {
  const grown = { left: 0, scale: 2, top: 0 };
  const from = { ...middle, spread: 1 };
  const near = { from, to: { left: 220, spread: 1, top: 210 } };
  expect(pinchedPlace(grown, near, frame).left).toBeCloseTo(MOVED_SHARE);
  expect(pinchedPlace(grown, near, frame).top).toBeCloseTo(-MOVED_SHARE);
  const far = { from, to: { left: 900, spread: 1, top: -900 } };
  expect(pinchedPlace(grown, far, frame)).toStrictEqual({ left: 0.5, scale: 2, top: -0.5 });
});

test('the photo never gets smaller than its frame or larger than four times', () => {
  const closing = { from: { ...middle, spread: 100 }, to: { ...middle, spread: 10 } };
  expect(pinchedPlace(wholePlace, closing, frame).scale).toBe(1);
  const opening = { from: { ...middle, spread: 10 }, to: { ...middle, spread: 100 } };
  expect(pinchedPlace(wholePlace, opening, frame).scale).toBe(LARGEST_SCALE);
});

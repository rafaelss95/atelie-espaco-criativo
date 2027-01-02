import { expect, test } from 'vitest';
import { WheelPush } from '#source/wheel-push';

const EVENT_COUNT = 24;
const FRAME_IN_MILLISECONDS = 16;
const REST_IN_MILLISECONDS = 400;
const SLOWING = 0.85;
const STRONGEST_IN_PIXELS = 60;
const WEAK_IN_PIXELS = 3;
const slowingDistances = Array.from(
  { length: EVENT_COUNT },
  (_event, index) => STRONGEST_IN_PIXELS * SLOWING ** index,
);

test('a push that slows down counts once to each side', () => {
  expect(startsOf(slowingDistances)).toStrictEqual([0]);
  expect(startsOf(slowingDistances.map((distance) => -distance))).toStrictEqual([0]);
});

test('a push after a rest counts again', () => {
  const push = new WheelPush();
  expect(push.isNew(STRONGEST_IN_PIXELS, 0)).toBe(true);
  expect(push.isNew(STRONGEST_IN_PIXELS, FRAME_IN_MILLISECONDS)).toBe(false);
  expect(push.isNew(STRONGEST_IN_PIXELS, REST_IN_MILLISECONDS)).toBe(true);
});

test('a push that comes while another one slows down counts too', () =>
  expect(startsOf([slowingDistances, slowingDistances].flat())).toStrictEqual([0, EVENT_COUNT]));

test('a push too weak to be meant does not count', () =>
  expect(startsOf(slowingDistances.map(() => WEAK_IN_PIXELS))).toStrictEqual([]));

function startsOf(distances: ReadonlyArray<number>): ReadonlyArray<number> {
  const push = new WheelPush();
  return distances.flatMap((distance, index) =>
    push.isNew(distance, index * FRAME_IN_MILLISECONDS) ? [index] : [],
  );
}

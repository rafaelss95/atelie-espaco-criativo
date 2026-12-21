import { expect, test } from 'vitest';
import {
  PackStep,
  packQuantities,
  packQuantity,
  smallestPackQuantity,
  steppedPackQuantity,
} from '#source/packs.ts';

const BULK_PACK = 100;
const LARGE_PACK = 50;
const MEDIUM_PACK = 25;
const SMALLEST_PACK = 10;

test('reads a pack quantity and falls back to the smallest pack', () => {
  expect(packQuantities()).toStrictEqual([SMALLEST_PACK, MEDIUM_PACK, LARGE_PACK, BULK_PACK]);
  expect(packQuantity('50')).toBe(LARGE_PACK);
  expect(packQuantity('7')).toBe(smallestPackQuantity());
  expect(packQuantity('')).toBe(smallestPackQuantity());
});

test('steps to the next pack up or down and stops at the ends', () => {
  expect(steppedPackQuantity('25', PackStep.UP)).toBe(LARGE_PACK);
  expect(steppedPackQuantity('25', PackStep.DOWN)).toBe(SMALLEST_PACK);
  expect(steppedPackQuantity('100', PackStep.UP)).toBeNull();
  expect(steppedPackQuantity('10', PackStep.DOWN)).toBeNull();
});

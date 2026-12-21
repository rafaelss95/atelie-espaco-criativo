import { expect, test } from 'vitest';
import {
  PackStep,
  packQuantities,
  packQuantity,
  smallestPackQuantity,
  steppedPackQuantity,
} from '#source/packs.ts';

test('reads a pack quantity and falls back to the smallest pack', () => {
  expect(packQuantities()).toStrictEqual([10, 25, 50, 100]);
  expect(packQuantity('50')).toBe(50);
  expect(packQuantity('7')).toBe(smallestPackQuantity());
  expect(packQuantity('')).toBe(smallestPackQuantity());
});

test('steps to the next pack up or down and stops at the ends', () => {
  expect(steppedPackQuantity('25', PackStep.UP)).toBe(50);
  expect(steppedPackQuantity('25', PackStep.DOWN)).toBe(10);
  expect(steppedPackQuantity('100', PackStep.UP)).toBeNull();
  expect(steppedPackQuantity('10', PackStep.DOWN)).toBeNull();
});

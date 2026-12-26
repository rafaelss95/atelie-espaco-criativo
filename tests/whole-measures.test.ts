import { expect, test } from 'vitest';
import { wholeMeasures } from '#source/whole-measures';

test('a measure stays with its unit', () => {
  expect(wholeMeasures('Adesivo, 4x4 cm')).toBe('Adesivo, 4x4\u00A0cm');
});

test('the other spaces of a text stay as they are', () => {
  expect(wholeMeasures('2 unidades')).toBe('2 unidades');
});

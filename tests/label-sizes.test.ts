import { expect, test } from 'vitest';
import { labelSizes } from '#source/label-sizes';

test('the sizes keep their measures, from the smallest to the largest', () => {
  const measures = labelSizes.map(({ mark, measure }) => `${mark} ${measure}`);
  expect(measures).toStrictEqual(['P 2x5 cm', 'M 3x5 cm', 'G 6x8 cm']);
});

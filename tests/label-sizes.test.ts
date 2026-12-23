import { expect, test } from 'vitest';
import { labelSizes } from '#source/label-sizes.ts';
import { comesInOneSize } from '#source/school-label-count.ts';
import { activeSchoolLabels } from '#source/school-labels.ts';

test('only the loose sheet asks for one size, and every size has its measure', async () => {
  const labels = await activeSchoolLabels();
  const [sheet, ...others] = labels.filter((label) => comesInOneSize(label));
  expect(others).toEqual([]);
  expect(sheet?.slug).toBe('cartela-avulsa');
  const measures = labelSizes.map(({ mark, measure }) => `${mark} ${measure}`);
  expect(measures).toEqual(['P 2x5 cm', 'M 3x5 cm', 'G 6x8 cm']);
  const marks = new Set(sheet?.items.map(({ mark }) => mark));
  expect(marks).toEqual(new Set(labelSizes.map(({ mark }) => mark)));
});

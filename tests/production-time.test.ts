import { expect, test } from 'vitest';
import { MissingProductionTimeError } from '#source/errors/missing-production-time-error';
import { productionBusinessDaysOf, productionTimeRange } from '#source/production-time';
import { activeSchoolLabels } from '#source/school-labels';

test('every label keeps its own production time', async () => {
  const labels = await activeSchoolLabels();
  const times = labels.map(({ productionBusinessDays, slug }) => [slug, productionBusinessDays]);
  expect(Object.fromEntries(times)).toStrictEqual({
    'adesivo-de-vinil': 3,
    'cartela-avulsa': 3,
    'cartela-avulsa-mista': 3,
    chaveiro: 3,
    'kit-basico': 3,
    'kit-completo': 3,
    'kit-ideal': 3,
    'kit-maternal': 3,
  });
});

test('a label without a production time stops the build', () => {
  const row = { production_business_days: null, slug: 'kit-ideal' };
  expect(() => productionBusinessDaysOf(row)).toThrow(MissingProductionTimeError);
});

test('the production time of the shop goes from the shortest to the longest', () => {
  const labels = [
    { productionBusinessDays: 4 },
    { productionBusinessDays: 2 },
    { productionBusinessDays: 7 },
  ];
  expect(productionTimeRange(labels)).toStrictEqual({ longest: 7, shortest: 2 });
});

test('a shop without labels has no production time', () => {
  expect(() => productionTimeRange([])).toThrow(MissingProductionTimeError);
});

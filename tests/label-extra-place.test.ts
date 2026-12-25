import { expect, test } from 'vitest';
import { LabelExtraPlace, labelExtraPlace } from '#source/label-extra-place';
import { activeSchoolLabels } from '#source/school-labels';

test('the extra takes the room that the choices of each item leave', async () => {
  const labels = await activeSchoolLabels();
  const places = Object.fromEntries(labels.map((label) => [label.slug, labelExtraPlace(label)]));
  expect(places).toStrictEqual({
    'adesivo-de-vinil': LabelExtraPlace.BELOW_CHOICES,
    'cartela-avulsa': LabelExtraPlace.BESIDE_TOTAL,
    'cartela-avulsa-mista': LabelExtraPlace.BESIDE_TOTAL,
    chaveiro: LabelExtraPlace.WHOLE_COLUMN,
    'kit-basico': LabelExtraPlace.BESIDE_TOTAL,
    'kit-completo': LabelExtraPlace.BESIDE_TOTAL,
    'kit-ideal': LabelExtraPlace.BESIDE_TOTAL,
    'kit-maternal': LabelExtraPlace.BESIDE_TOTAL,
  });
});

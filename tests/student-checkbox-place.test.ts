import { expect, test } from 'vitest';
import { activeSchoolLabels } from '#source/school-labels';
import { StudentCheckboxPlace, studentCheckboxPlace } from '#source/student-checkbox-place';

test('the extra takes the room that the choices of each item leave', async () => {
  const labels = await activeSchoolLabels();
  const places = Object.fromEntries(
    labels.map((label) => [label.slug, studentCheckboxPlace(label)]),
  );
  expect(places).toStrictEqual({
    'adesivo-de-vinil': StudentCheckboxPlace.BELOW_OPTIONS,
    'cartela-avulsa': StudentCheckboxPlace.BESIDE_TOTAL,
    'cartela-avulsa-mista': StudentCheckboxPlace.BESIDE_TOTAL,
    chaveiro: StudentCheckboxPlace.WHOLE_COLUMN,
    'kit-basico': StudentCheckboxPlace.BESIDE_TOTAL,
    'kit-completo': StudentCheckboxPlace.BESIDE_TOTAL,
    'kit-ideal': StudentCheckboxPlace.BESIDE_TOTAL,
    'kit-maternal': StudentCheckboxPlace.BESIDE_TOTAL,
  });
});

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
    'cartela-avulsa': StudentCheckboxPlace.ABOVE_TOTAL,
    'cartela-avulsa-mista': StudentCheckboxPlace.ABOVE_TOTAL,
    chaveiro: StudentCheckboxPlace.WHOLE_COLUMN,
    'kit-basico': StudentCheckboxPlace.ABOVE_TOTAL,
    'kit-completo': StudentCheckboxPlace.ABOVE_TOTAL,
    'kit-ideal': StudentCheckboxPlace.ABOVE_TOTAL,
    'kit-maternal': StudentCheckboxPlace.ABOVE_TOTAL,
  });
});

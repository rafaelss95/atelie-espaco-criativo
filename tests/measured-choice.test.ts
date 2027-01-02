import { expect, test } from 'vitest';
import type { SchoolLabel } from '#source/school-labels';
import { measuredChoice } from '#source/measured-choice';
import { activeSchoolLabels } from '#source/school-labels';

test('the metrics name every choice of the shop without its price', async () => {
  const labels = await activeSchoolLabels();
  expect(labels.flatMap((label) => measuredChoices(label))).toStrictEqual([
    ['adesivo-de-vinil', 'quantity', ['2', '5']],
    ['cartela-avulsa', 'material', ['paper', 'vinyl']],
    ['cartela-avulsa', 'size', ['P', 'M', 'G']],
    ['cartela-avulsa-mista', 'material', ['paper', 'vinyl']],
  ]);
});

function measuredChoices({ options, slug }: SchoolLabel): ReadonlyArray<unknown> {
  return options.map(({ choices, kind }) => [
    slug,
    kind,
    choices.map((choice) => measuredChoice(kind, choice)),
  ]);
}

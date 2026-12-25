import { expect, test } from 'vitest';
import { ChoiceGesture, choiceGesture } from '#source/choice-gesture';
import { activeSchoolLabels } from '#source/school-labels';

test('each choice of the loose sheet has a gesture of its own', async () => {
  await expect(gesturesOf('cartela-avulsa')).resolves.toStrictEqual([
    [ChoiceGesture.GLOSS, ChoiceGesture.POUR],
    [ChoiceGesture.SKIP, ChoiceGesture.JUMP, ChoiceGesture.SLAM],
  ]);
});

test('only the washable material gets water', async () => {
  await expect(gesturesOf('cartela-avulsa-mista')).resolves.toStrictEqual([
    [ChoiceGesture.GLOSS, ChoiceGesture.POUR],
  ]);
});

test('an amount only pops', async () => {
  await expect(gesturesOf('adesivo-de-vinil')).resolves.toStrictEqual([
    [ChoiceGesture.POP, ChoiceGesture.POP],
  ]);
});

async function gesturesOf(slug: string): Promise<ChoiceGesture[][]> {
  const labels = await activeSchoolLabels();
  const options = labels.find((label) => label.slug === slug)?.options ?? [];
  return options.map(({ choices, kind }) => choices.map((choice) => choiceGesture(kind, choice)));
}

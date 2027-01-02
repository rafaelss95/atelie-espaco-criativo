import { expect, test } from 'vitest';
import { RadioGesture, radioGesture } from '#source/radio-gesture';
import { activeSchoolLabels } from '#source/school-labels';

test('each choice of the loose sheet has a gesture of its own', async () => {
  await expect(gesturesOf('cartela-avulsa')).resolves.toStrictEqual([
    [RadioGesture.GLOSS, RadioGesture.POUR],
    [RadioGesture.SKIP, RadioGesture.JUMP, RadioGesture.SLAM],
  ]);
});

test('only the washable material gets water', async () => {
  await expect(gesturesOf('cartela-avulsa-mista')).resolves.toStrictEqual([
    [RadioGesture.GLOSS, RadioGesture.POUR],
  ]);
});

test('an amount sticks its stickers', async () => {
  await expect(gesturesOf('adesivo-de-vinil')).resolves.toStrictEqual([
    [RadioGesture.STICK, RadioGesture.STICK],
  ]);
});

async function gesturesOf(slug: string): Promise<ReadonlyArray<RadioGesture[]>> {
  const labels = await activeSchoolLabels();
  const options = labels.find((label) => label.slug === slug)?.options ?? [];
  return options.map(({ choices, kind }) => choices.map((choice) => radioGesture(kind, choice)));
}

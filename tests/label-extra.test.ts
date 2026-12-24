import { expect, test } from 'vitest';
import { activeLabelExtra } from '#source/label-extra';
import { activeSchoolLabels } from '#source/school-labels';

test('the extra keeps its price', async () => {
  await expect(activeLabelExtra()).resolves.toMatchObject({ name: 'Aluninho', priceInReais: 28 });
});

test('the extra is not a label of its own', async () => {
  const labels = await activeSchoolLabels();
  expect(labels.map(({ slug }) => slug)).not.toContain('colecao-aluninhos');
});

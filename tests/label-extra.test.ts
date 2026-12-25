import { expect, test } from 'vitest';
import { activeLabelExtra } from '#source/label-extra';

test('the extra keeps its price', async () => {
  await expect(activeLabelExtra()).resolves.toMatchObject({ name: 'Aluninho', priceInReais: 28 });
});

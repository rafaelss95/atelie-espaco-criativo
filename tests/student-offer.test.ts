import { expect, test } from 'vitest';
import { activeStudentOffer } from '#source/student-offer';

test('the extra keeps its price', async () => {
  await expect(activeStudentOffer()).resolves.toMatchObject({ name: 'Aluninho', priceInReais: 28 });
});

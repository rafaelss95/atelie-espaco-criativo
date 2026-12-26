import { expect, test } from 'vitest';
import { activeSchoolLabels } from '#source/school-labels';
import { totalsWithStudent } from '#source/totals-with-student';

const labels = await activeSchoolLabels();
const kits = labels.filter(({ slug }) => slug === 'kit-basico');

test('both totals of an item count the extra', async () => {
  const totals = await Promise.all(kits.map((kit) => totalsWithStudent(kit)));
  expect(totals).toStrictEqual([{ 'chosen-total': 'R$ 60,90', 'former-total': 'R$ 64,50' }]);
});

test('an item without a former price has one total', async () => {
  const totals = await Promise.all(
    kits.map((kit) => totalsWithStudent({ ...kit, originalPriceInReais: null })),
  );
  expect(totals).toStrictEqual([{ 'chosen-total': 'R$ 60,90' }]);
});

import { expect, test } from 'vitest';
import { copy } from '#source/copy';
import { cardDescription, cardMaterial } from '#source/school-label-card';
import { SchoolLabelCategory } from '#source/school-label-category';
import { activeSchoolLabels } from '#source/school-labels';

const LONGEST_DESCRIPTION = 80;

test('a card tells only the start of a long description', async () => {
  const labels = await activeSchoolLabels();
  expect(labels).not.toHaveLength(0);
  for (const label of labels) {
    const text = cardDescription(label);
    expect(text.length).toBeLessThanOrEqual(LONGEST_DESCRIPTION);
    expect(label.description.startsWith(text.slice(0, -1))).toBe(true);
    expect(text.endsWith('.')).toBe(true);
  }
});

test('only the kit in vinyl says that it can get wet', async () => {
  const labels = await activeSchoolLabels();
  const kits = labels.filter(({ category }) => category === SchoolLabelCategory.KIT);
  expect(kits.map((kit) => [kit.name, cardMaterial(kit)])).toEqual([
    ['Kit Maternal', copy.text.labelCardVinyl],
    ['Kit Básico', copy.text.labelCardPaper],
    ['Kit Ideal', copy.text.labelCardPaper],
    ['Kit Completo', copy.text.labelCardPaper],
  ]);
});

test('a card stays quiet about a material that the shopper still chooses', async () => {
  const labels = await activeSchoolLabels();
  const sheets = labels.filter(({ category }) => category === SchoolLabelCategory.SHEET);
  expect(sheets).not.toHaveLength(0);
  for (const sheet of sheets) {
    expect(cardMaterial(sheet)).toBeNull();
  }
});

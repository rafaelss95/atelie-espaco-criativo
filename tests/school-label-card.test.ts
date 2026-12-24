import { expect, test } from 'vitest';
import { copy } from '#source/copy';
import { cardDescription, cardMaterial, cardQuantity } from '#source/school-label-card';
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

test('a card tells how many labels come together', async () => {
  const labels = await activeSchoolLabels();
  const quantities = labels.map((label) => [label.name, cardQuantity(label)]);
  expect(Object.fromEntries(quantities)).toMatchObject({
    'Cartela avulsa mista': '18 etiquetas',
    'Kit Básico': '53 etiquetas',
    'Kit Completo': '112 etiquetas',
    'Kit Ideal': '74 etiquetas',
    'Kit Maternal': '34 etiquetas',
  });
});

test('the card of the loose sheet tells the fewest and the most labels of its sizes', async () => {
  const labels = await activeSchoolLabels();
  const sheet = labels.find(({ slug }) => slug === 'cartela-avulsa');
  expect.assert(sheet != null);
  expect(cardQuantity(sheet)).toBe('De 8 a 40 etiquetas');
});

test('a card without labels to count tells no quantity', async () => {
  const labels = await activeSchoolLabels();
  const uncounted = labels.filter((label) => cardQuantity(label) == null);
  expect(uncounted.map(({ name }) => name)).toEqual(['Adesivo vinil', 'Chaveiro']);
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

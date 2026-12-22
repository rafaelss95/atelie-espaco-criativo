import { expect, test } from 'vitest';
import { cardDescription, cardPrice } from '#source/school-label-card.ts';
import { activeSchoolLabels } from '#source/school-labels.ts';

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

test('the price of a card breaks only before the amount', async () => {
  const labels = await activeSchoolLabels();
  expect(labels.map((label) => cardPrice(label))).toContain('A\u00A0partir\u00A0de R$\u00A07,00');
});

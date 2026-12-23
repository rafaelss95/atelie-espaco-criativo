import { expect, test } from 'vitest';
import { cardDescription } from '#source/school-label-card.ts';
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

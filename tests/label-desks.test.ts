import { expect, test } from 'vitest';
import { labelDesks } from '#source/label-desks';
import { labelSizes } from '#source/label-sizes';
import { WHOLE_DESK_VIEW } from '#source/overlay';
import { SchoolLabelCategory } from '#source/school-label-category';

const desks = Object.values(labelDesks);

test('every desk has a button for the whole picture and one for each kind of label in it', () => {
  for (const { labels, views } of desks) {
    const labelMarks = labels.map(({ mark }) => mark);
    expect(new Set(views.map(({ mark }) => mark))).toStrictEqual(new Set(['', ...labelMarks]));
  }
});

test('every desk starts with the button of the whole picture', () => {
  for (const { views } of desks) {
    const [first] = views;
    expect(first?.mark).toBe('');
  }
});

test('a desk with sizes has a button for each size', () => {
  const sizeMarks = labelSizes.map(({ mark }) => mark);
  for (const category of [SchoolLabelCategory.KIT, SchoolLabelCategory.SHEET]) {
    const { views } = labelDesks[category];
    expect(views.map(({ mark }) => mark)).toStrictEqual(['', ...sizeMarks]);
  }
});

test('every button of a desk has a word of its own in the address', () => {
  for (const { views } of desks) {
    const words = views.map(({ view }) => view);
    const [whole] = words;
    expect(whole).toBe(WHOLE_DESK_VIEW);
    expect(new Set(words).size).toBe(words.length);
    for (const word of words) {
      expect(word).toMatch(/^[a-z]+$/u);
    }
  }
});

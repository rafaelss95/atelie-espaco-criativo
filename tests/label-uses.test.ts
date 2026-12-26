import { expect, test } from 'vitest';
import { labelSizes } from '#source/label-sizes';
import { labelUses } from '#source/label-uses';
import { SchoolLabelCategory } from '#source/school-label-category';

const desks = Object.values(labelUses);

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

test('the things of a desk are in alphabetical order', () => {
  for (const category of [SchoolLabelCategory.KEYCHAIN, SchoolLabelCategory.STICKER]) {
    const [, ...things] = labelUses[category].views.map(({ name }) => name);
    expect(things).toStrictEqual(things.toSorted((one, other) => one.localeCompare(other)));
  }
});

test('the things of a desk are read in the picture in the order of their buttons', () => {
  for (const category of [SchoolLabelCategory.KEYCHAIN, SchoolLabelCategory.STICKER]) {
    const { labels, views } = labelUses[category];
    const [, ...marks] = views.map(({ mark }) => mark);
    const read = labels.toSorted(
      (one, other) => distanceFromStart(one.place) - distanceFromStart(other.place),
    );
    expect([...new Set(read.map(({ mark }) => mark))]).toStrictEqual(marks);
  }
});

test('a desk with sizes has a button for each size', () => {
  const sizeMarks = labelSizes.map(({ mark }) => mark);
  for (const category of [SchoolLabelCategory.KIT, SchoolLabelCategory.SHEET]) {
    const { views } = labelUses[category];
    expect(views.map(({ mark }) => mark)).toStrictEqual(['', ...sizeMarks]);
  }
});

test('every button of a desk except the whole one has a word of its own in the address', () => {
  for (const { views } of desks) {
    const words = views.map(({ view }) => view);
    const [whole, ...parts] = words;
    expect(whole).toBe('');
    expect(new Set(words).size).toBe(words.length);
    for (const word of parts) {
      expect(word).toMatch(/^[a-z]+$/u);
    }
  }
});

function distanceFromStart(place: string): number {
  const [left = 0, top = 0] = (place.match(/\d+/gu) ?? []).map(Number);
  return left + top;
}

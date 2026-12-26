import { expect, test } from 'vitest';
import { labelSizes } from '#source/label-sizes';
import { labelUses } from '#source/label-uses';
import { SchoolLabelCategory } from '#source/school-label-category';

const LETTERS_PATTERN = /^[a-z]+$/u;
const categories = Object.values(SchoolLabelCategory);

test('the uses of every category start with its whole desk', () => {
  for (const category of categories) {
    const [desk, ...uses] = labelUses(category);
    expect(desk).toMatchObject({ mark: '', view: '' });
    expect(uses.every(({ mark }) => mark.length > 0)).toBe(true);
  }
});

test('the desk of a category has every label of its other photos', () => {
  for (const category of categories) {
    const [desk, ...uses] = labelUses(category);
    const labels = uses.flatMap((use) => use.labels);
    expect(desk?.labels).toHaveLength(labels.length);
  }
});

test('the things of a keychain and of a sticker are in alphabetical order', () => {
  for (const category of [SchoolLabelCategory.KEYCHAIN, SchoolLabelCategory.STICKER]) {
    const [, ...things] = labelUses(category).map(({ name }) => name);
    expect(things).toStrictEqual(things.toSorted((one, other) => one.localeCompare(other)));
  }
});

test('a kit and a sheet have a photo for each size, from the small to the large', () => {
  const sizeMarks = labelSizes.map(({ mark }) => mark);
  for (const category of [SchoolLabelCategory.KIT, SchoolLabelCategory.SHEET]) {
    const [, ...marks] = labelUses(category).map(({ mark }) => mark);
    expect(marks).toStrictEqual(sizeMarks);
  }
});

test('every photo of a use has a word of its own in the address', () => {
  for (const category of categories) {
    const [, ...words] = labelUses(category).map(({ view }) => view);
    expect(new Set(words).size).toBe(words.length);
    for (const word of words) {
      expect(word).toMatch(LETTERS_PATTERN);
    }
  }
});

test('every photo of a use tells what it shows', () => {
  for (const category of categories) {
    const descriptions = labelUses(category).map(({ pictureAlt }) => pictureAlt);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  }
});

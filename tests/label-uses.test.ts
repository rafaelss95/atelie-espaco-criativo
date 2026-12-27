import { expect, test } from 'vitest';
import { areaByShape } from '#source/label-name-areas';
import { labelSizes } from '#source/label-sizes';
import { labelUses } from '#source/label-uses';
import { SchoolLabelCategory } from '#source/school-label-category';
import { activeSchoolLabels } from '#source/school-labels';

const LETTERS_PATTERN = /^[a-z]+$/u;
const categories = Object.values(SchoolLabelCategory);
const schoolLabels = await activeSchoolLabels();
const sizeCategories = new Set([SchoolLabelCategory.KIT, SchoolLabelCategory.SHEET]);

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

test('the things of a kit and of a sheet wear the labels of that item', () => {
  const items = schoolLabels.filter(({ category }) => sizeCategories.has(category));
  const shared = labelUses(SchoolLabelCategory.KIT);
  const own = items.flatMap(({ category, pictureName }) => labelUses(category, pictureName));
  const uses = [shared, own].flat();
  expect(new Set(uses.map(({ picture }) => picture)).size).toBe(uses.length);
  const shapes = own.flatMap((use) => use.labels.map(({ shape }) => shape));
  const artShapes = items.flatMap(({ pictureName }) =>
    labelSizes.map(({ mark }) => `${pictureName}-${mark}`),
  );
  expect(new Set(shapes)).toStrictEqual(new Set(artShapes));
  expect(artShapes.filter((shape) => !areaByShape.has(shape))).toStrictEqual([]);
});

test('an item with no photos of its own takes the ones of its category', () => {
  for (const category of categories) {
    expect(labelUses(category, 'unknown')).toStrictEqual(labelUses(category));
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

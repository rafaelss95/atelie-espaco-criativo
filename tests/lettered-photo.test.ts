import { expect, test } from 'vitest';
import { letteredPhoto } from '#source/lettered-photo';
import { SchoolLabelCategory } from '#source/school-label-category';
import { activeSchoolLabels } from '#source/school-labels';

const NUMBER_PATTERN = /^(?:-?\d+(?:\.\d+)? ){5}-?\d+(?:\.\d+)?$/u;
const extraNames = ['boy-label-paper', 'gift-keychain', 'girl-label-paper', 'student-labels'];
const labels = await activeSchoolLabels();
const pictureNames = [labels.map(({ pictureName }) => pictureName), extraNames].flat();
const photos = pictureNames.flatMap((pictureName) => letteredPhoto(pictureName) ?? []);

test('the photo of every item and of every extra has the measures of its labels', () => {
  expect(photos).toHaveLength(pictureNames.length);
});

test('every photo has a place for the name and a place for the class', () => {
  for (const { designs } of photos) {
    expect(designs.flatMap(({ layouts }) => layouts)).not.toStrictEqual([]);
    expect(designs.flatMap(({ schoolClass }) => schoolClass)).not.toStrictEqual([]);
  }
});

test('every design letters a label, and every label has its design', () => {
  for (const { designs, sheets } of photos) {
    const used = sheets.flatMap(({ places }) => places.map(({ design }) => design));
    const names = designs.map(({ name }) => name);
    expect([...new Set(used)].toSorted()).toStrictEqual(names.toSorted());
  }
});

test('every label has a whole matrix', () => {
  for (const { sheets } of photos) {
    for (const { matrix } of sheets.flatMap(({ places }) => places)) {
      expect(matrix).toMatch(NUMBER_PATTERN);
    }
  }
});

test('only the kits have an upright photo', () => {
  const upright = labels.filter(({ pictureName }) => letteredPhoto(pictureName)?.portrait != null);
  const kits = labels.filter(({ category }) => category === SchoolLabelCategory.KIT);
  expect(upright).toStrictEqual(kits);
});

test('a picture with no measures has no letters', () => {
  expect(letteredPhoto('coala')).toBeNull();
});

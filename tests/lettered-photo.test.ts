import { expect, test } from 'vitest';
import type { LabelDesign } from '#source/lettered-photo';
import { letteredPhoto } from '#source/lettered-photo';
import { SchoolLabelCategory } from '#source/school-label-category';
import { activeSchoolLabels } from '#source/school-labels';

const GIFT_NAME = 'gift-keychain';
const NUMBER_PATTERN = /^(?:-?\d+(?:\.\d+)? ){5}-?\d+(?:\.\d+)?$/u;
const labels = await activeSchoolLabels();
const pictureNames = [...labels.map(({ pictureName }) => pictureName), GIFT_NAME];
const photos = pictureNames.flatMap((pictureName) => letteredPhoto(pictureName) ?? []);

test('the photo of every item and of the gift has the measures of its labels', () =>
  expect(photos).toHaveLength(pictureNames.length));

test('every photo has a place for the name, one for the school, and one for the class', () => {
  for (const { designs } of photos) {
    expect(designs.flatMap(({ layouts }) => layouts)).not.toStrictEqual([]);
    expect(designs.flatMap(({ classLines }) => classLines)).not.toStrictEqual([]);
    expect(designs.flatMap(({ schoolLayouts = [] }) => schoolLayouts)).not.toStrictEqual([]);
  }
});

test('every label with the class has the school, except the round one of a sheet', () => {
  const designs = photos.flatMap((photo) => photo.designs);
  const withoutSchool = designs.filter((design) => isWithoutSchool(design));
  expect(withoutSchool.map(({ name }) => name)).toStrictEqual(['round']);
});

test('every photo has the example words of its labels', () => {
  for (const { example } of photos) {
    expect(example.name).not.toBe('');
    expect(example.school).not.toBe('');
    expect(example.schoolClass).not.toBe('');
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
  const uprightLabels = labels.filter(
    ({ pictureName }) => letteredPhoto(pictureName)?.portrait != null,
  );
  const kits = labels.filter(({ category }) => category === SchoolLabelCategory.KIT);
  expect(uprightLabels).toStrictEqual(kits);
});

test('a picture with no measures has no letters', () => expect(letteredPhoto('coala')).toBeNull());

function isWithoutSchool({ classLines, schoolLayouts = [] }: LabelDesign): boolean {
  return classLines.length > 0 && schoolLayouts.length === 0;
}

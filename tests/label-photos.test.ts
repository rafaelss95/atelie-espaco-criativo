import { expect, test } from 'vitest';
import { copy } from '#source/copy';
import { itemPhotos, usePhotos } from '#source/label-photos';
import { SchoolLabelCategory } from '#source/school-label-category';

const categories = Object.values(SchoolLabelCategory);
const coala = { material: 'Papel', name: 'Coala' };

test('the photos of an item start with its own, and the uses come next', () => {
  for (const category of categories) {
    const [item, desk, ...uses] = itemPhotos({ ...coala, category });
    expect(item).toMatchObject({ name: 'Papel', title: 'Coala', use: null, view: '' });
    expect(desk).toMatchObject({ title: copy.text.labelPhotoDesk, view: 'mesa' });
    expect(uses).toStrictEqual(usePhotos(category).slice(1));
  }
});

test('the photos of a use have no photo of an item', () => {
  for (const category of categories) {
    expect(usePhotos(category).every(({ use }) => use != null)).toBe(true);
  }
});

test('the photo of a thing says only its name, and the photo of a size says its things too', () => {
  for (const category of [SchoolLabelCategory.KEYCHAIN, SchoolLabelCategory.STICKER]) {
    const [, ...things] = usePhotos(category);
    expect(things.map(({ title }) => title)).toStrictEqual(things.map(({ name }) => name));
  }
  const [, small] = usePhotos(SchoolLabelCategory.KIT);
  expect(small?.title).toBe(`2x5 cm: ${copy.text.labelSizeSmallThings}`);
});

test('every photo of an item has a title and an address of its own', () => {
  for (const category of categories) {
    const photos = itemPhotos({ ...coala, category });
    expect(new Set(photos.map(({ title }) => title)).size).toBe(photos.length);
    expect(new Set(photos.map(({ view }) => view)).size).toBe(photos.length);
  }
});

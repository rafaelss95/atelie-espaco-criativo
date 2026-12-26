import { expect, test } from 'vitest';
import { copy } from '#source/copy';
import { itemPhotos, usePhotos } from '#source/label-photos';
import { SchoolLabelCategory } from '#source/school-label-category';

const categories = Object.values(SchoolLabelCategory);

test('the photos of an item start with its own, and the uses come next', () => {
  for (const category of categories) {
    const [item, desk, ...uses] = itemPhotos(category);
    expect(item).toMatchObject({ title: copy.text.labelPhotoItem, use: null, view: '' });
    expect(desk).toMatchObject({ title: copy.text.labelPhotoDesk, view: 'mesa' });
    expect(uses).toStrictEqual(usePhotos(category).slice(1));
  }
});

test('the photos of a use have no photo of an item', () => {
  for (const category of categories) {
    expect(usePhotos(category).every(({ use }) => use != null)).toBe(true);
  }
});

test('every photo of an item has a title and an address of its own', () => {
  for (const category of categories) {
    const photos = itemPhotos(category);
    expect(new Set(photos.map(({ title }) => title)).size).toBe(photos.length);
    expect(new Set(photos.map(({ view }) => view)).size).toBe(photos.length);
  }
});

import { expect, test } from 'vitest';
import { copy } from '#source/copy';
import { sizeDetails } from '#source/option-details';

const STICKER_COUNT = 8;

test('a size tells its amount, its measure and its use', () => {
  expect(sizeDetails('G', STICKER_COUNT)).toStrictEqual({
    mark: 'G',
    measure: '6x8 cm',
    title: '8 etiquetas',
    use: copy.text.labelSizeLargeCardUse,
  });
});

test('a choice that is not a size has no details of a size', () => {
  expect(sizeDetails('Vinil lavável', STICKER_COUNT)).toBeNull();
});

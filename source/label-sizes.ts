import largePicture from '#assets/label-size-large.webp';
import mediumPicture from '#assets/label-size-medium.webp';
import smallPicture from '#assets/label-size-small.webp';
import { copy } from '#source/copy.ts';

export const labelSizes = [
  {
    mark: 'P',
    measure: '2x5 cm',
    name: 'small',
    picture: smallPicture,
    use: copy.text.labelSizeSmallUse,
  },
  {
    mark: 'M',
    measure: '3x5 cm',
    name: 'medium',
    picture: mediumPicture,
    use: copy.text.labelSizeMediumUse,
  },
  {
    mark: 'G',
    measure: '6x8 cm',
    name: 'large',
    picture: largePicture,
    use: copy.text.labelSizeLargeUse,
  },
] as const;

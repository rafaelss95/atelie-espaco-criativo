import largePicture from '#assets/label-size-large.webp';
import mediumPicture from '#assets/label-size-medium.webp';
import smallPicture from '#assets/label-size-small.webp';
import { copy } from '#source/copy';

export const labelSizes = [
  {
    cardUse: copy.text.labelSizeSmallCardUse,
    mark: 'P',
    measure: '2x5 cm',
    name: 'small',
    overlayId: 'label-size-small',
    picture: smallPicture,
    things: copy.text.labelSizeSmallThings,
    use: copy.text.labelSizeSmallUse,
  },
  {
    cardUse: copy.text.labelSizeMediumCardUse,
    mark: 'M',
    measure: '3x5 cm',
    name: 'medium',
    overlayId: 'label-size-medium',
    picture: mediumPicture,
    things: copy.text.labelSizeMediumThings,
    use: copy.text.labelSizeMediumUse,
  },
  {
    cardUse: copy.text.labelSizeLargeCardUse,
    mark: 'G',
    measure: '6x8 cm',
    name: 'large',
    overlayId: 'label-size-large',
    picture: largePicture,
    things: copy.text.labelSizeLargeThings,
    use: copy.text.labelSizeLargeUse,
  },
] as const;

export type LabelSize = (typeof labelSizes)[number];

export type LabelSizeName = LabelSize['name'];

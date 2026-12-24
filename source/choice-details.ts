import { schoolLabelStickerCount } from '#source/copy.ts';
import { labelSizes } from '#source/label-sizes.ts';

export function sizeDetails(mark?: string, count?: number): ChoiceDetails | null {
  const size = labelSizes.find((labelSize) => labelSize.mark === mark);
  if (size == null || count == null) {
    return null;
  }
  return {
    mark: size.mark,
    measure: size.measure,
    title: schoolLabelStickerCount(count),
    use: size.use,
  };
}

export type ChoiceDetails = {
  mark?: string;
  measure?: string;
  price?: string;
  title: string;
  use?: string;
};

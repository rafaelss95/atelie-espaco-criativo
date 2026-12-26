import { schoolLabelStickerCount } from '#source/copy';
import { labelSizes } from '#source/label-sizes';

export function sizeDetails(mark?: string, count?: number): OptionDetails | null {
  const size = labelSizes.find((labelSize) => labelSize.mark === mark);
  if (size == null || count == null) {
    return null;
  }
  return {
    mark: size.mark,
    measure: size.measure,
    title: schoolLabelStickerCount(count),
    use: size.cardUse,
  };
}

export type OptionDetails = {
  count?: number | undefined;
  mark?: string;
  measure?: string;
  price?: string | undefined;
  title: string;
  use?: string | undefined;
};

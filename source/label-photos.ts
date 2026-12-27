import type { LabelUse } from '#source/label-uses';
import type { SchoolLabelCategory } from '#source/school-label-category';
import { labelUses } from '#source/label-uses';
import { wholeMeasures } from '#source/whole-measures';

const DESK_VIEW = 'mesa';

export function itemPhotos({
  category,
  material,
  name,
  pictureName,
}: PhotographedItem): ReadonlyArray<LabelPhoto> {
  const itemPhoto = {
    mark: '',
    name: wholeMeasures(material),
    things: '',
    title: name,
    use: null,
    view: '',
  };
  const [desk, ...uses] = usePhotos(category, pictureName);
  return desk == null ? [itemPhoto] : [itemPhoto, { ...desk, view: DESK_VIEW }, ...uses];
}

export function usePhotos(
  category: SchoolLabelCategory,
  pictureName?: string,
): ReadonlyArray<LabelPhoto> {
  return labelUses(category, pictureName).map((use) => {
    const { mark, name, things, title, view } = use;
    return { mark, name, things, title, use, view };
  });
}

export type LabelPhoto = {
  mark: string;
  name: string;
  things: string;
  title: string;
  use: LabelUse | null;
  view: string;
};

type PhotographedItem = {
  category: SchoolLabelCategory;
  material: string;
  name: string;
  pictureName: string;
};

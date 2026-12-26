import type { LabelUse } from '#source/label-uses';
import type { SchoolLabelCategory } from '#source/school-label-category';
import { copy, labelPhotoTitle } from '#source/copy';
import { labelUses } from '#source/label-uses';

const DESK_VIEW = 'mesa';
const itemPhoto: LabelPhoto = {
  mark: '',
  name: copy.text.labelPhotoItem,
  things: '',
  title: copy.text.labelPhotoItem,
  use: null,
  view: '',
};

export function itemPhotos(category: SchoolLabelCategory): ReadonlyArray<LabelPhoto> {
  const [desk, ...uses] = usePhotos(category);
  return desk == null ? [itemPhoto] : [itemPhoto, { ...desk, view: DESK_VIEW }, ...uses];
}

export function usePhotos(category: SchoolLabelCategory): ReadonlyArray<LabelPhoto> {
  return labelUses(category).map((use) => {
    const { mark, name, things, view } = use;
    const title = mark.length === 0 ? copy.text.labelPhotoDesk : labelPhotoTitle(name, things);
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

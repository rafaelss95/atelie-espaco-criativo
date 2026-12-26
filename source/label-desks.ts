import type { ImageMetadata } from 'astro';
import keychainPicture from '#assets/label-desk-keychain.webp';
import stickerPicture from '#assets/label-desk-sticker.webp';
import schoolPicture from '#assets/label-desk.webp';
import { copy } from '#source/copy';
import { keychainPlaces, schoolLabelPlaces, stickerPlaces } from '#source/desk-labels';
import { labelSizes } from '#source/label-sizes';
import { SchoolLabelCategory } from '#source/school-label-category';

const keychainDesk: LabelDesk = {
  labels: keychainPlaces,
  picture: keychainPicture,
  pictureAlt: copy.text.labelDeskKeychainPicture,
  views: [
    { mark: '', name: copy.text.labelDeskWhole, things: copy.text.labelDeskWholeThings },
    {
      mark: 'backpack',
      name: copy.text.labelDeskBackpacks,
      things: copy.text.labelDeskBackpacksPlace,
    },
    {
      mark: 'pencil-case',
      name: copy.text.labelDeskPencilCases,
      things: copy.text.labelDeskPencilCasesPlace,
    },
    {
      mark: 'lunch-bag',
      name: copy.text.labelDeskLunchBags,
      things: copy.text.labelDeskLunchBagsPlace,
    },
  ],
};
const schoolDesk: LabelDesk = {
  labels: schoolLabelPlaces,
  picture: schoolPicture,
  pictureAlt: copy.text.labelDeskPicture,
  views: [
    { mark: '', name: copy.text.labelDeskWhole, things: copy.text.labelDeskWholeThingsInSizes },
    ...labelSizes.map(({ mark, measure, things }) => ({ mark, name: measure, things })),
  ],
};
const stickerDesk: LabelDesk = {
  labels: stickerPlaces,
  picture: stickerPicture,
  pictureAlt: copy.text.labelDeskStickerPicture,
  views: [
    { mark: '', name: copy.text.labelDeskWhole, things: copy.text.labelDeskWholeThings },
    { mark: 'bottle', name: copy.text.labelDeskBottles, things: copy.text.labelDeskBottlesPlace },
    {
      mark: 'container',
      name: copy.text.labelDeskContainers,
      things: copy.text.labelDeskContainersPlace,
    },
    { mark: 'cup', name: copy.text.labelDeskCups, things: copy.text.labelDeskCupsPlace },
  ],
};
export const labelDesks: Readonly<Record<SchoolLabelCategory, LabelDesk>> = {
  [SchoolLabelCategory.KEYCHAIN]: keychainDesk,
  [SchoolLabelCategory.KIT]: schoolDesk,
  [SchoolLabelCategory.SHEET]: schoolDesk,
  [SchoolLabelCategory.STICKER]: stickerDesk,
};

export function labelDeskMarks(views: ReadonlyArray<LabelDeskView>): string[] {
  return views.flatMap(({ mark }) => (mark.length > 0 ? [mark] : []));
}

type DeskLabel = {
  mark: string;
  matrix: string;
  place: string;
  reach: DeskReach;
  shape?: string;
  thing: string;
};

type DeskReach = { height: number; width: number };

export type LabelDesk = {
  labels: ReadonlyArray<DeskLabel>;
  picture: ImageMetadata;
  pictureAlt: string;
  views: ReadonlyArray<LabelDeskView>;
};

export type LabelDeskView = { mark: string; name: string; things: string };

import type { ImageMetadata } from 'astro';
import keychainPicture from '#assets/label-desk-keychain.webp';
import stickerPicture from '#assets/label-desk-sticker.webp';
import schoolPicture from '#assets/label-desk.webp';
import { copy } from '#source/copy';
import { keychainPlaces, schoolLabelPlaces, stickerPlaces } from '#source/desk-labels';
import { labelSizes } from '#source/label-sizes';
import { WHOLE_DESK_VIEW } from '#source/overlay';
import { SchoolLabelCategory } from '#source/school-label-category';

const keychainDesk: LabelDesk = {
  labels: keychainPlaces,
  picture: keychainPicture,
  pictureAlt: copy.text.labelDeskKeychainPicture,
  views: [
    {
      mark: '',
      name: copy.text.labelDeskWhole,
      things: copy.text.labelDeskWholeThings,
      view: WHOLE_DESK_VIEW,
    },
    {
      mark: 'backpack',
      name: copy.text.labelDeskBackpacks,
      things: copy.text.labelDeskBackpacksPlace,
      view: 'mochilas',
    },
    {
      mark: 'pencil-case',
      name: copy.text.labelDeskPencilCases,
      things: copy.text.labelDeskPencilCasesPlace,
      view: 'estojos',
    },
    {
      mark: 'lunch-bag',
      name: copy.text.labelDeskLunchBags,
      things: copy.text.labelDeskLunchBagsPlace,
      view: 'lancheiras',
    },
  ],
};
const schoolDesk: LabelDesk = {
  labels: schoolLabelPlaces,
  picture: schoolPicture,
  pictureAlt: copy.text.labelDeskPicture,
  views: [
    {
      mark: '',
      name: copy.text.labelDeskWhole,
      things: copy.text.labelDeskWholeThingsInSizes,
      view: WHOLE_DESK_VIEW,
    },
    ...labelSizes.map(({ mark, measure, things, view }) => ({ mark, name: measure, things, view })),
  ],
};
const stickerDesk: LabelDesk = {
  labels: stickerPlaces,
  picture: stickerPicture,
  pictureAlt: copy.text.labelDeskStickerPicture,
  views: [
    {
      mark: '',
      name: copy.text.labelDeskWhole,
      things: copy.text.labelDeskWholeThings,
      view: WHOLE_DESK_VIEW,
    },
    {
      mark: 'bottle',
      name: copy.text.labelDeskBottles,
      things: copy.text.labelDeskBottlesPlace,
      view: 'garrafas',
    },
    {
      mark: 'container',
      name: copy.text.labelDeskContainers,
      things: copy.text.labelDeskContainersPlace,
      view: 'vasilhas',
    },
    {
      mark: 'cup',
      name: copy.text.labelDeskCups,
      things: copy.text.labelDeskCupsPlace,
      view: 'copos',
    },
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

export type LabelDeskView = { mark: string; name: string; things: string; view: string };

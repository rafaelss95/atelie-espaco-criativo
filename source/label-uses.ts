import type { ImageMetadata } from 'astro';
import keychainPicture from '#assets/label-uses-keychain.webp';
import stickerPicture from '#assets/label-uses-sticker.webp';
import schoolPicture from '#assets/label-uses.webp';
import { copy } from '#source/copy';
import { keychainPlaces, schoolLabelPlaces, stickerPlaces } from '#source/desk-labels';
import { labelSizes } from '#source/label-sizes';
import { SchoolLabelCategory } from '#source/school-label-category';

const keychainDesk: LabelUses = {
  labels: keychainPlaces,
  picture: keychainPicture,
  pictureAlt: copy.text.labelUsesKeychainPicture,
  views: [
    { mark: '', name: copy.text.labelUsesWhole, things: copy.text.labelUsesWholeThings, view: '' },
    {
      mark: 'pencil-case',
      name: copy.text.labelUsesPencilCases,
      things: copy.text.labelUsesPencilCasesPlace,
      view: 'estojos',
    },
    {
      mark: 'lunch-bag',
      name: copy.text.labelUsesLunchBags,
      things: copy.text.labelUsesLunchBagsPlace,
      view: 'lancheiras',
    },
    {
      mark: 'backpack',
      name: copy.text.labelUsesBackpacks,
      things: copy.text.labelUsesBackpacksPlace,
      view: 'mochilas',
    },
  ],
};
const schoolDesk: LabelUses = {
  labels: schoolLabelPlaces,
  picture: schoolPicture,
  pictureAlt: copy.text.labelUsesPicture,
  views: [
    {
      mark: '',
      name: copy.text.labelUsesWhole,
      things: copy.text.labelUsesWholeThingsInSizes,
      view: '',
    },
    ...labelSizes.map(({ mark, measure, things, view }) => ({ mark, name: measure, things, view })),
  ],
};
const stickerDesk: LabelUses = {
  labels: stickerPlaces,
  picture: stickerPicture,
  pictureAlt: copy.text.labelUsesStickerPicture,
  views: [
    { mark: '', name: copy.text.labelUsesWhole, things: copy.text.labelUsesWholeThings, view: '' },
    {
      mark: 'cup',
      name: copy.text.labelUsesCups,
      things: copy.text.labelUsesCupsPlace,
      view: 'copos',
    },
    {
      mark: 'bottle',
      name: copy.text.labelUsesBottles,
      things: copy.text.labelUsesBottlesPlace,
      view: 'garrafas',
    },
    {
      mark: 'container',
      name: copy.text.labelUsesContainers,
      things: copy.text.labelUsesContainersPlace,
      view: 'vasilhas',
    },
  ],
};
export const labelUses: Readonly<Record<SchoolLabelCategory, LabelUses>> = {
  [SchoolLabelCategory.KEYCHAIN]: keychainDesk,
  [SchoolLabelCategory.KIT]: schoolDesk,
  [SchoolLabelCategory.SHEET]: schoolDesk,
  [SchoolLabelCategory.STICKER]: stickerDesk,
};

export function labelUsesMarks(views: ReadonlyArray<LabelUsesView>): string[] {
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

export type LabelUses = {
  labels: ReadonlyArray<DeskLabel>;
  picture: ImageMetadata;
  pictureAlt: string;
  views: ReadonlyArray<LabelUsesView>;
};

export type LabelUsesView = { mark: string; name: string; things: string; view: string };

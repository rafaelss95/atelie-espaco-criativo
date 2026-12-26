import type { ImageMetadata } from 'astro';
import keychainPicture from '#assets/label-desk-keychain.webp';
import stickerPicture from '#assets/label-desk-sticker.webp';
import schoolPicture from '#assets/label-desk.webp';
import { copy } from '#source/copy';
import { keychainPlaces, schoolLabelPlaces, stickerPlaces } from '#source/desk-labels';
import { labelSizes } from '#source/label-sizes';
import { SchoolLabelCategory } from '#source/school-label-category';

const wholeDesk: LabelDeskView = { mark: '', name: copy.text.labelDeskWhole };
const keychainDesk: LabelDesk = {
  hasSizes: false,
  labels: keychainPlaces,
  picture: keychainPicture,
  pictureAlt: copy.text.labelDeskKeychainPicture,
  views: [
    wholeDesk,
    { mark: 'backpack', name: copy.text.labelDeskBackpack },
    { mark: 'pencil-case', name: copy.text.labelDeskPencilCase },
  ],
};
const schoolDesk: LabelDesk = {
  hasSizes: true,
  labels: schoolLabelPlaces,
  picture: schoolPicture,
  pictureAlt: copy.text.labelDeskPicture,
  views: [wholeDesk, ...labelSizes.map(({ mark, measure }) => ({ mark, name: measure }))],
};
const stickerDesk: LabelDesk = {
  hasSizes: false,
  labels: stickerPlaces,
  picture: stickerPicture,
  pictureAlt: copy.text.labelDeskStickerPicture,
  views: [
    wholeDesk,
    { mark: 'bottle', name: copy.text.labelDeskBottle },
    { mark: 'container', name: copy.text.labelDeskContainer },
  ],
};
export const labelDesks: Readonly<Record<SchoolLabelCategory, LabelDesk>> = {
  [SchoolLabelCategory.KEYCHAIN]: keychainDesk,
  [SchoolLabelCategory.KIT]: schoolDesk,
  [SchoolLabelCategory.SHEET]: schoolDesk,
  [SchoolLabelCategory.STICKER]: stickerDesk,
};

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
  hasSizes: boolean;
  labels: ReadonlyArray<DeskLabel>;
  picture: ImageMetadata;
  pictureAlt: string;
  views: ReadonlyArray<LabelDeskView>;
};

export type LabelDeskView = { mark: string; name: string };

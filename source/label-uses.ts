import type { ImageMetadata } from 'astro';
import backpackPicture from '#assets/label-uses/backpack.webp';
import bottlePicture from '#assets/label-uses/bottle.webp';
import containerPicture from '#assets/label-uses/container.webp';
import cupPicture from '#assets/label-uses/cup.webp';
import keychainDeskPicture from '#assets/label-uses/keychain-desk.webp';
import largePicture from '#assets/label-uses/large.webp';
import lunchBagPicture from '#assets/label-uses/lunch-bag.webp';
import mediumPicture from '#assets/label-uses/medium.webp';
import pencilCasePicture from '#assets/label-uses/pencil-case.webp';
import schoolDeskPicture from '#assets/label-uses/school-desk.webp';
import smallPicture from '#assets/label-uses/small.webp';
import stickerDeskPicture from '#assets/label-uses/sticker-desk.webp';
import { copy, labelPhotoTitle } from '#source/copy';
import { labelSizes } from '#source/label-sizes';
import { labelUsePlaces } from '#source/label-use-places';
import { SchoolLabelCategory } from '#source/school-label-category';

const artPictures = import.meta.glob<ImageMetadata>('/src/assets/label-uses/*/*.webp', {
  eager: true,
  import: 'default',
});
const photoBySize = {
  large: {
    labels: labelUsePlaces.large,
    picture: largePicture,
    pictureAlt: copy.text.labelUsesLargePicture,
  },
  medium: {
    labels: labelUsePlaces.medium,
    picture: mediumPicture,
    pictureAlt: copy.text.labelUsesMediumPicture,
  },
  small: {
    labels: labelUsePlaces.small,
    picture: smallPicture,
    pictureAlt: copy.text.labelUsesSmallPicture,
  },
};
const keychainUses = [
  {
    labels: labelUsePlaces.keychainDesk,
    mark: '',
    name: copy.text.labelUsesWhole,
    photo: 'keychain-desk',
    picture: keychainDeskPicture,
    pictureAlt: copy.text.labelUsesKeychainPicture,
    things: copy.text.labelUsesWholeThings,
    title: copy.text.labelPhotoDesk,
    view: '',
  },
  {
    labels: labelUsePlaces.pencilCase,
    mark: 'pencil-case',
    name: copy.text.labelUsesPencilCases,
    photo: 'pencil-case',
    picture: pencilCasePicture,
    pictureAlt: copy.text.labelUsesPencilCasePicture,
    things: copy.text.labelUsesPencilCasesPlace,
    title: copy.text.labelUsesPencilCases,
    view: 'estojos',
  },
  {
    labels: labelUsePlaces.lunchBag,
    mark: 'lunch-bag',
    name: copy.text.labelUsesLunchBags,
    photo: 'lunch-bag',
    picture: lunchBagPicture,
    pictureAlt: copy.text.labelUsesLunchBagPicture,
    things: copy.text.labelUsesLunchBagsPlace,
    title: copy.text.labelUsesLunchBags,
    view: 'lancheiras',
  },
  {
    labels: labelUsePlaces.backpack,
    mark: 'backpack',
    name: copy.text.labelUsesBackpacks,
    photo: 'backpack',
    picture: backpackPicture,
    pictureAlt: copy.text.labelUsesBackpackPicture,
    things: copy.text.labelUsesBackpacksPlace,
    title: copy.text.labelUsesBackpacks,
    view: 'mochilas',
  },
] as const;
const sizeUses = [
  {
    labels: labelUsePlaces.schoolDesk,
    mark: '',
    name: copy.text.labelUsesWhole,
    photo: 'school-desk',
    picture: schoolDeskPicture,
    pictureAlt: copy.text.labelUsesPicture,
    things: copy.text.labelUsesWholeThingsInSizes,
    title: copy.text.labelPhotoDesk,
    view: '',
  },
  ...labelSizes.map(({ mark, measure, name, things, view }) => {
    const { labels, picture, pictureAlt } = photoBySize[name];
    return {
      labels,
      mark,
      name: measure,
      photo: name,
      picture,
      pictureAlt,
      things,
      title: labelPhotoTitle(mark, measure),
      view,
    };
  }),
] as const;
const stickerUses = [
  {
    labels: labelUsePlaces.stickerDesk,
    mark: '',
    name: copy.text.labelUsesWhole,
    photo: 'sticker-desk',
    picture: stickerDeskPicture,
    pictureAlt: copy.text.labelUsesStickerPicture,
    things: copy.text.labelUsesWholeThings,
    title: copy.text.labelPhotoDesk,
    view: '',
  },
  {
    labels: labelUsePlaces.cup,
    mark: 'cup',
    name: copy.text.labelUsesCups,
    photo: 'cup',
    picture: cupPicture,
    pictureAlt: copy.text.labelUsesCupPicture,
    things: copy.text.labelUsesCupsPlace,
    title: copy.text.labelUsesCups,
    view: 'copos',
  },
  {
    labels: labelUsePlaces.bottle,
    mark: 'bottle',
    name: copy.text.labelUsesBottles,
    photo: 'bottle',
    picture: bottlePicture,
    pictureAlt: copy.text.labelUsesBottlePicture,
    things: copy.text.labelUsesBottlesPlace,
    title: copy.text.labelUsesBottles,
    view: 'garrafas',
  },
  {
    labels: labelUsePlaces.container,
    mark: 'container',
    name: copy.text.labelUsesContainers,
    photo: 'container',
    picture: containerPicture,
    pictureAlt: copy.text.labelUsesContainerPicture,
    things: copy.text.labelUsesContainersPlace,
    title: copy.text.labelUsesContainers,
    view: 'vasilhas',
  },
] as const;
const usesByCategory: Readonly<Record<SchoolLabelCategory, ReadonlyArray<LabelUse>>> = {
  [SchoolLabelCategory.KEYCHAIN]: keychainUses,
  [SchoolLabelCategory.KIT]: sizeUses,
  [SchoolLabelCategory.SHEET]: sizeUses,
  [SchoolLabelCategory.STICKER]: stickerUses,
};

export function labelUses(
  category: SchoolLabelCategory,
  pictureName = '',
): ReadonlyArray<LabelUse> {
  return usesByCategory[category].map((use) => useWithArt(use, pictureName));
}

function useWithArt(use: LabelUse, pictureName: string): LabelUse {
  const picture = artPictures[`/src/assets/label-uses/${pictureName}/${use.photo}.webp`];
  if (picture == null) {
    return use;
  }
  const labels = use.labels.map((label) => ({ ...label, shape: `${pictureName}-${label.shape}` }));
  return { ...use, labels, picture };
}

export type LabelUse = {
  labels: ReadonlyArray<UseLabel>;
  mark: string;
  name: string;
  photo: string;
  picture: ImageMetadata;
  pictureAlt: string;
  things: string;
  title: string;
  view: string;
};

type UseLabel = { matrix: string; shade?: string; shape: string };

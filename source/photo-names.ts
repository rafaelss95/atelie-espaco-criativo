export enum PhotoNames {
  ERASED = 'erased',
  PRINTED = 'printed',
}

export const photoFolders = {
  [PhotoNames.ERASED]: {
    page: '/src/assets/school-labels/blank',
    portrait: '/src/assets/school-labels/blank-portrait',
  },
  [PhotoNames.PRINTED]: {
    page: '/src/assets/school-labels',
    portrait: '/src/assets/school-labels/portrait',
  },
} as const satisfies Record<PhotoNames, PhotoFolders>;

type PhotoFolders = { page: string; portrait: string };

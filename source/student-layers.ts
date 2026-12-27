import { SchoolChildName } from '#source/school-child-name';

export const studentLayers = {
  [SchoolChildName.BOY]: { back: [], front: 'head' },
  [SchoolChildName.GIRL]: { back: ['head'], front: 'face' },
} satisfies Record<SchoolChildName, StudentLayers>;

type StudentLayers = { back: ReadonlyArray<string>; front: string };

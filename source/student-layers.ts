import { SchoolChildName } from '#source/school-child-name';

export const studentLayers = {
  [SchoolChildName.BOY]: { backLayers: [], front: 'head' },
  [SchoolChildName.GIRL]: { backLayers: ['head'], front: 'face' },
} satisfies Record<SchoolChildName, StudentLayers>;

type StudentLayers = { backLayers: ReadonlyArray<string>; front: string };

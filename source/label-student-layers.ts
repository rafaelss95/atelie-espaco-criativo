import { SchoolChildName } from '#source/school-child-name';

export const labelStudentLayers = {
  [SchoolChildName.BOY]: { back: [], front: 'head' },
  [SchoolChildName.GIRL]: { back: ['head'], front: 'face' },
} satisfies Record<SchoolChildName, LabelStudentLayers>;

type LabelStudentLayers = { back: ReadonlyArray<string>; front: string };

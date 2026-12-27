import type { LabelText } from '#source/label-name-lines';
import { copy } from '#source/copy';
import { letteredPhoto } from '#source/lettered-photo';

const homeExample = { name: copy.text.exampleChildName, schoolClass: copy.text.exampleSchoolClass };

export function labelExample(pictureName = ''): LabelText {
  return letteredPhoto(pictureName)?.example ?? homeExample;
}

export function labelWords(pictureName?: string): LabelWords {
  const { name, schoolClass } = labelExample(pictureName);
  return {
    'data-empty-class': copy.text.schoolClassLabel,
    'data-empty-name': copy.text.childNameLabel,
    'data-example-class': schoolClass,
    'data-example-name': name,
  };
}

type LabelWords = {
  'data-empty-class': string;
  'data-empty-name': string;
  'data-example-class': string;
  'data-example-name': string;
};

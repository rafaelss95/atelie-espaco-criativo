import type { LabelText } from '#source/label-name-lines';
import { copy } from '#source/copy';
import { letteredPhoto } from '#source/lettered-photo';

const homeExample = {
  name: copy.text.exampleChildName,
  school: '',
  schoolClass: copy.text.exampleSchoolClass,
};

export function labelExample(pictureName = ''): LabelText {
  return letteredPhoto(pictureName)?.example ?? homeExample;
}

export function labelWords(pictureName?: string): LabelWords {
  const { name, school, schoolClass } = labelExample(pictureName);
  return {
    'data-empty-class': copy.text.schoolClassLabel,
    'data-empty-name': copy.text.childNameLabel,
    'data-empty-school': copy.text.schoolNameLabel,
    'data-example-class': schoolClass,
    'data-example-name': name,
    'data-example-school': school,
  };
}

type LabelWords = {
  'data-empty-class': string;
  'data-empty-name': string;
  'data-empty-school': string;
  'data-example-class': string;
  'data-example-name': string;
  'data-example-school': string;
};

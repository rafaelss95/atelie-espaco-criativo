import { expect, test } from 'vitest';
import { copy } from '#source/copy';
import { labelExample, labelWords } from '#source/label-words';

const homeExample = {
  name: copy.text.exampleChildName,
  school: '',
  schoolClass: copy.text.exampleSchoolClass,
};

test('the example of a label is what the photo of its item shows', () => {
  expect(labelExample('basic-kit')).toStrictEqual({
    name: 'Maria Flor',
    school: 'Escola Machado de Assis',
    schoolClass: 'Jardim 1',
  });
});

test('a label with no item, or with no words in its photo, has the example of the home page', () => {
  expect(labelExample()).toStrictEqual(homeExample);
  expect(labelExample('coala')).toStrictEqual(homeExample);
});

test('a label carries its example and the words of the empty fields', () => {
  expect(labelWords('basic-kit')).toStrictEqual({
    'data-empty-class': copy.text.schoolClassLabel,
    'data-empty-name': copy.text.childNameLabel,
    'data-empty-school': copy.text.schoolNameLabel,
    'data-example-class': 'Jardim 1',
    'data-example-name': 'Maria Flor',
    'data-example-school': 'Escola Machado de Assis',
  });
});

import { expect, test } from 'vitest';
import { parseSamples, sampleFeedbacks, withSamples } from '#source/sample-feedbacks';

const feedback = {
  city: 'Aracaju',
  countryDivision: 'SE',
  name: 'Customer',
  productName: 'Box',
  rating: 5,
  text: 'Excellent experience.',
};

test('the samples stay out of the published site and of a build without a branch', () => {
  for (const branch of [undefined, '', 'main']) {
    const samples = sampleFeedbacks(branch);
    expect(samples).toEqual([]);
    expect(withSamples([feedback], samples)).toEqual([feedback]);
  }
});

test('a preview keeps only the rating of each feedback', () => {
  const samples = parseSamples(JSON.stringify(sampleFeedbacks('cursor/new-look')));
  const [sample] = samples;
  expect(sample).toBeDefined();
  expect(withSamples([feedback], samples)).toEqual([
    { countryDivision: 'SE', rating: feedback.rating, ...sample },
  ]);
});

test('reads no sample from another shape', () => {
  expect(parseSamples('{}')).toEqual([]);
  expect(parseSamples('[1]')).toEqual([]);
});

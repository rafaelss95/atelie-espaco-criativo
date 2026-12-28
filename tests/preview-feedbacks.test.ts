import { expect, test } from 'vitest';
import {
  parsePreviewFeedbacks,
  previewFeedbacks,
  withPreviewFeedbacks,
} from '#source/preview-feedbacks';

const feedback = {
  city: 'Aracaju',
  countryDivision: 'SE',
  name: 'Customer',
  productName: 'Box',
  rating: 5,
  text: 'Excellent experience.',
};

test('the preview feedbacks stay out of the published site and of a build without a branch', () => {
  for (const branch of [undefined, '', 'main']) {
    const feedbacks = previewFeedbacks(branch);
    expect(feedbacks).toStrictEqual([]);
    expect(withPreviewFeedbacks([feedback], feedbacks)).toStrictEqual([feedback]);
  }
});

test('a preview keeps only the rating of each feedback', () => {
  const feedbacks = parsePreviewFeedbacks(JSON.stringify(previewFeedbacks('cursor/new-look')));
  const [first] = feedbacks;
  expect(first).toBeDefined();
  expect(withPreviewFeedbacks([feedback], feedbacks)).toStrictEqual([
    { rating: feedback.rating, ...first },
  ]);
});

test('reads no preview feedback from another shape', () => {
  expect(parsePreviewFeedbacks('{}')).toStrictEqual([]);
  expect(parsePreviewFeedbacks('[1]')).toStrictEqual([]);
});

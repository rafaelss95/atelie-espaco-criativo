import { expect, test } from 'vitest';
import { sampleFeedbacks } from '#source/sample-feedbacks.ts';

test('the samples stay out of the published site and of a build without a branch', () => {
  for (const branch of [undefined, '', 'main']) {
    expect(sampleFeedbacks(branch)).toEqual([]);
  }
});

test('a preview shows samples that name no customer', () => {
  const samples = sampleFeedbacks('cursor/new-look');
  expect(samples.length).toBeGreaterThan(0);
  for (const { name } of samples) {
    expect(name).toBe('Nome da cliente');
  }
});

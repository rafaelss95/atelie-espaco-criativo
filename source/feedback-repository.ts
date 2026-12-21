import { getApiList, hasNumbers, hasTexts, isPayload } from '#source/api-payload.ts';

export const MAXIMUM_RATING = 5;

const PREVIEW_FEEDBACK_COUNT = 3;
const PREVIEW_TEXT_LENGTH_LIMIT = 60;

export const EMPTY_FEEDBACK: FeedbackRecord = {
  city: '',
  countryDivision: '',
  name: '',
  productName: '',
  quantity: 0,
  rating: 0,
  text: '',
};

export async function getFeedbacks(): Promise<ReadonlyArray<FeedbackRecord>> {
  return (await getApiList('/api/feedbacks', 'feedbacks', isFeedbackRecord)) ?? [];
}

export function previewFeedbacks(
  feedbacks: ReadonlyArray<FeedbackRecord>,
): ReadonlyArray<FeedbackRecord> {
  return feedbacks
    .filter((feedback) => feedback.text.length <= PREVIEW_TEXT_LENGTH_LIMIT)
    .slice(0, PREVIEW_FEEDBACK_COUNT);
}

function isFeedbackRecord(value: unknown): value is FeedbackRecord {
  return (
    isPayload(value) &&
    hasTexts(value, ['city', 'countryDivision', 'name', 'productName', 'text']) &&
    hasNumbers(value, ['quantity', 'rating'])
  );
}

export type FeedbackRecord = {
  city: string;
  countryDivision: string;
  name: string;
  productName: string;
  quantity: number;
  rating: number;
  text: string;
};

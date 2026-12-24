import { hasTexts, isListOf, isPayload } from '#source/api-payload';

export const MAXIMUM_RATING = 5;

export async function getFeedbacks(): Promise<ReadonlyArray<FeedbackRecord>> {
  try {
    const response = await fetch('/api/feedbacks', { headers: { Accept: 'application/json' } });
    const payload: unknown = response.ok ? await response.json() : null;
    const feedbacks = isPayload(payload) ? payload.feedbacks : null;
    return isListOf(feedbacks, isFeedbackRecord) ? feedbacks : [];
  } catch {
    return [];
  }
}

function isFeedbackRecord(value: unknown): value is FeedbackRecord {
  return (
    isPayload(value) &&
    hasTexts(value, ['city', 'countryDivision', 'name', 'productName', 'text']) &&
    Number.isFinite(value.rating)
  );
}

export type FeedbackRecord = {
  city: string;
  countryDivision: string;
  name: string;
  productName: string;
  rating: number;
  text: string;
};

import { hasOptionalTexts, hasTexts, isListOf, isPayload } from '#source/api-payload';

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
    hasTexts(value, ['name', 'text']) &&
    hasOptionalTexts(value, ['city', 'countryDivision', 'productName']) &&
    Number.isFinite(value.rating)
  );
}

export type FeedbackRecord = {
  city: string | null;
  countryDivision: string | null;
  name: string;
  productName: string | null;
  rating: number;
  text: string;
};

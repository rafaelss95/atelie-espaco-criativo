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

export function previewFeedbacks(
  feedbacks: ReadonlyArray<FeedbackRecord>,
): ReadonlyArray<FeedbackRecord> {
  return feedbacks
    .filter((feedback) => feedback.text.length <= PREVIEW_TEXT_LENGTH_LIMIT)
    .slice(0, PREVIEW_FEEDBACK_COUNT);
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

type FeedbackApiPayload = { feedbacks?: unknown };

function isFeedbackRecord(value: unknown): value is FeedbackRecord {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const feedback = value as Partial<FeedbackRecord>;
  return (
    typeof feedback.city === 'string' &&
    typeof feedback.countryDivision === 'string' &&
    typeof feedback.name === 'string' &&
    typeof feedback.productName === 'string' &&
    typeof feedback.quantity === 'number' &&
    typeof feedback.rating === 'number' &&
    typeof feedback.text === 'string'
  );
}

export async function getFeedbacks(): Promise<readonly FeedbackRecord[]> {
  try {
    const response = await fetch('/api/feedbacks', { headers: { Accept: 'application/json' } });
    if (!response.ok) {
      return [];
    }
    const payload = (await response.json()) as FeedbackApiPayload;
    return Array.isArray(payload.feedbacks) && payload.feedbacks.every(isFeedbackRecord)
      ? payload.feedbacks
      : [];
  } catch {
    return [];
  }
}

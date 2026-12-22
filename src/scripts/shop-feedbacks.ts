import { cloneTemplate, findPart, findParts } from '#shop/shop-elements.ts';
import { feedbackDetails, feedbackRatingAriaLabel } from '#source/copy.ts';
import { getFeedbacks, MAXIMUM_RATING, previewFeedbacks } from '#source/feedback-repository.ts';

const LOOPED_SET_COUNT = 2;

export async function hydrateFeedbacks(): Promise<void> {
  const carousel = findPart('feedback-carousel', HTMLElement);
  const sets = carousel == null ? [] : findParts('feedback-set', HTMLElement, carousel);
  if (sets.length < LOOPED_SET_COUNT) {
    return;
  }
  const feedbacks = previewFeedbacks(await getFeedbacks());
  if (feedbacks.length === 0) {
    carousel?.closest('section')?.remove();
    return;
  }
  const cards = feedbacks.flatMap((feedback) => {
    const card = cloneTemplate('feedback-card-template', HTMLElement);
    if (card == null) {
      return [];
    }
    findPart('feedback-stars', HTMLElement, card)?.setAttribute(
      'aria-label',
      feedbackRatingAriaLabel(feedback.rating, MAXIMUM_RATING),
    );
    const texts: [string, string][] = [
      ['feedback-text', feedback.text],
      ['feedback-name', feedback.name],
      [
        'feedback-details',
        feedbackDetails(
          feedback.productName,
          feedback.quantity,
          `${feedback.city}/${feedback.countryDivision}`,
        ),
      ],
    ];
    for (const [name, text] of texts) {
      const element = findPart(name, HTMLElement, card);
      if (element != null) {
        element.textContent = text;
      }
    }
    return [card];
  });
  for (const set of sets) {
    set.replaceChildren(...cards.map((card) => card.cloneNode(true)));
  }
}

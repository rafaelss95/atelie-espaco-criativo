import type { FeedbackRecord } from '#source/feedback-repository.ts';
import type { Store } from '#store/store-state.ts';
import { feedbackDetails, feedbackRatingAriaLabel } from '#source/copy.ts';
import { getFeedbacks, MAXIMUM_RATING } from '#source/feedback-repository.ts';
import { parseSamples, withSamples } from '#source/sample-feedbacks.ts';
import { cloneTemplate, findPart } from '#store/store-elements.ts';
import { startMarquee } from '#store/store-marquee.ts';

export async function hydrateFeedbacks(store: Store): Promise<void> {
  const carousel = findPart('feedback-carousel', HTMLElement);
  const track = findPart('feedback-track', HTMLElement);
  if (carousel == null || track == null) {
    return;
  }
  const samples = parseSamples(carousel.dataset.samples ?? '[]');
  const cards = cardsOf(withSamples(await getFeedbacks(), samples));
  if (cards.length === 0) {
    carousel.closest('section')?.remove();
    return;
  }
  startMarquee(store, { cards, frame: carousel, track });
}

function cardsOf(feedbacks: ReadonlyArray<FeedbackRecord>): HTMLElement[] {
  return feedbacks.flatMap((feedback) => {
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
        feedbackDetails(feedback.productName, `${feedback.city}/${feedback.countryDivision}`),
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
}

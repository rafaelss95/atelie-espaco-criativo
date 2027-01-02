import type { Page } from '#scripts/state';
import type { FeedbackRecord } from '#source/feedback-repository';
import { cloneTemplate, findPart } from '#scripts/elements';
import { startMarquee } from '#scripts/marquee';
import { feedbackDetails, feedbackPlace, feedbackRatingAriaLabel } from '#source/copy';
import { withCustomers } from '#source/feedback-customers';
import { getFeedbacks, MAXIMUM_RATING } from '#source/feedback-repository';

export async function hydrateFeedbacks(page: Page): Promise<void> {
  const carousel = findPart('feedback-carousel', HTMLElement);
  const track = findPart('feedback-track', HTMLElement);
  if (carousel == null || track == null) {
    return;
  }
  const cards = cardsOf(withCustomers(await getFeedbacks()));
  if (cards.length === 0) {
    carousel.closest('section')?.remove();
    return;
  }
  startMarquee(page, { cards, frame: carousel, track });
}

function cardsOf(feedbacks: ReadonlyArray<FeedbackRecord>): ReadonlyArray<HTMLElement> {
  return feedbacks.flatMap((feedback) => {
    const card = cloneTemplate('feedback-card-template', HTMLElement);
    if (card == null) {
      return [];
    }
    findPart('feedback-stars', HTMLElement, card)?.setAttribute(
      'aria-label',
      feedbackRatingAriaLabel(feedback.rating, MAXIMUM_RATING),
    );
    const texts = [
      ['feedback-text', feedback.text],
      ['feedback-name', feedback.name],
      [
        'feedback-details',
        feedbackDetails(
          feedback.productName,
          feedbackPlace(feedback.city, feedback.countryDivision),
        ),
      ],
    ] as const;
    for (const [name, text] of texts) {
      const element = findPart(name, HTMLElement, card);
      if (element != null) {
        element.textContent = text;
      }
    }
    return [card];
  });
}

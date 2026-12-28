import type { Page } from '#scripts/state';
import type { FeedbackRecord } from '#source/feedback-repository';
import { cloneTemplate, findPart } from '#scripts/elements';
import { startMarquee } from '#scripts/marquee';
import { feedbackDetails, feedbackPlace, feedbackRatingAriaLabel } from '#source/copy';
import { getFeedbacks, MAXIMUM_RATING } from '#source/feedback-repository';
import { parsePreviewFeedbacks, withPreviewFeedbacks } from '#source/preview-feedbacks';

export async function hydrateFeedbacks(page: Page): Promise<void> {
  const carousel = findPart('feedback-carousel', HTMLElement);
  const track = findPart('feedback-track', HTMLElement);
  if (carousel == null || track == null) {
    return;
  }
  const replacements = parsePreviewFeedbacks(carousel.dataset.previewFeedbacks ?? '[]');
  const cards = cardsOf(withPreviewFeedbacks(await getFeedbacks(), replacements));
  if (cards.length === 0) {
    carousel.closest('section')?.remove();
    return;
  }
  startMarquee(page, { cards, frame: carousel, track });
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
        feedbackDetails(
          feedback.productName,
          feedbackPlace(feedback.city, feedback.countryDivision),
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
}

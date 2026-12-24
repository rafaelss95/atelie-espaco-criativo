import type { Page } from '#scripts/state';
import { findParts } from '#scripts/elements';

export function startChoiceCards({ signal }: Page): void {
  for (const cards of findParts('choice-cards', HTMLElement)) {
    cards.addEventListener(
      'change',
      () => {
        cards.toggleAttribute('data-live', true);
      },
      { once: true, signal },
    );
  }
}

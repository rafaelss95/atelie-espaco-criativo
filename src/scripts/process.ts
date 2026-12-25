import type { Page } from '#scripts/state';
import { findPart } from '#scripts/elements';
import { playEachVisit, rewind } from '#scripts/visits';

export function startProcess({ signal }: Page): void {
  const steps = findPart('process-steps', HTMLElement);
  if (steps == null) {
    return;
  }
  playEachVisit({
    cue: steps,
    play: (visit) => {
      const animations = steps.getAnimations({ subtree: true });
      steps.toggleAttribute('data-playing', true);
      visit.addEventListener('abort', () => {
        steps.toggleAttribute('data-playing', false);
        rewind(animations);
      });
    },
    ratio: 0.35,
    signal,
    stage: steps,
  });
}

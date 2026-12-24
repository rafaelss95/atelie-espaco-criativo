import type { Page } from '#scripts/state';
import { findPart } from '#scripts/elements';

const START_RATIO = 0.35;

export function startProcess({ signal }: Page): void {
  const steps = findPart('process-steps', HTMLElement);
  if (steps == null) {
    return;
  }
  let animations: ReadonlyArray<Animation> = [];
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries.at(-1);
      if (entry == null) {
        return;
      }
      if (!entry.isIntersecting) {
        steps.toggleAttribute('data-playing', false);
        rewind(animations);
        return;
      }
      if (entry.intersectionRatio >= START_RATIO && !Object.hasOwn(steps.dataset, 'playing')) {
        animations = steps.getAnimations({ subtree: true });
        steps.toggleAttribute('data-playing', true);
      }
    },
    { threshold: [0, START_RATIO] },
  );
  observer.observe(steps);
  signal.addEventListener('abort', () => {
    observer.unobserve(steps);
  });
}

function rewind(animations: ReadonlyArray<Animation>): void {
  for (const animation of animations) {
    animation.currentTime = 0;
  }
}

import type { Store } from '#store/store-state.ts';
import { findPart } from '#store/store-elements.ts';

const START_RATIO = 0.35;

export function startProcess({ signal }: Store): void {
  const steps = findPart('process-steps', HTMLElement);
  if (steps == null) {
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries.at(-1);
      if (entry == null) {
        return;
      }
      if (!entry.isIntersecting) {
        steps.toggleAttribute('data-playing', false);
      }
      if (entry.intersectionRatio >= START_RATIO) {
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

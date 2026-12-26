const WHOLE_RATIO = 0.9;

export function playEachVisit({ cue, play, ratio = WHOLE_RATIO, signal, stage }: Visits): void {
  let visit: AbortController | null = null;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { intersectionRatio, isIntersecting, target } of entries) {
        if (target === stage) {
          stage.toggleAttribute('data-resting', !isIntersecting);
        }
        if (target === stage && !isIntersecting) {
          visit?.abort();
          visit = null;
        } else if (target === cue && intersectionRatio >= ratio && visit == null) {
          visit = new AbortController();
          play(AbortSignal.any([signal, visit.signal]));
        }
      }
    },
    { threshold: [0, ratio] },
  );
  for (const part of [cue, stage]) {
    observer.observe(part);
  }
  signal.addEventListener('abort', () => {
    for (const part of [cue, stage]) {
      observer.unobserve(part);
    }
  });
}

export function rewind(animations: ReadonlyArray<Animation>): void {
  for (const animation of animations) {
    animation.currentTime = 0;
  }
}

type Visits = {
  cue: HTMLElement;
  play: (signal: AbortSignal) => void;
  ratio?: number;
  signal: AbortSignal;
  stage: HTMLElement;
};

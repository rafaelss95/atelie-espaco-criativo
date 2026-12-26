const REST_DELAY_IN_MILLISECONDS = 120;

export function watchScrollRest(track: HTMLElement, rest: () => void, signal: AbortSignal): void {
  if ('onscrollend' in track) {
    track.addEventListener('scrollend', rest, { signal });
  } else {
    guessScrollRest(track, rest, signal);
  }
}

function guessScrollRest(track: HTMLElement, rest: () => void, signal: AbortSignal): void {
  const guess: RestGuess = { isHeld: false };
  const wait = (): void => {
    clearTimeout(guess.timer);
    guess.timer = setTimeout(() => {
      if (!guess.isHeld) {
        rest();
      }
    }, REST_DELAY_IN_MILLISECONDS);
  };
  const touch = ({ touches }: TouchEvent): void => {
    guess.isHeld = touches.length > 0;
    wait();
  };
  track.addEventListener('scroll', wait, { passive: true, signal });
  for (const name of ['touchcancel', 'touchend', 'touchstart'] as const) {
    track.addEventListener(name, touch, { passive: true, signal });
  }
}

type RestGuess = { isHeld: boolean; timer?: ReturnType<typeof setTimeout> };

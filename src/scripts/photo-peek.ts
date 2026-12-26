import { MouseTrail } from '#scripts/mouse-trail';

const PAUSE_IN_MILLISECONDS = 80;

export function startPhotoPeek(
  choices: ReadonlyArray<HTMLElement>,
  show: (index: number) => void,
  signal: AbortSignal,
): void {
  const trail = new MouseTrail(signal);
  for (const [index, choice] of choices.entries()) {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const forget = (): void => {
      clearTimeout(timer ?? undefined);
    };
    const leave = (): void => {
      forget();
      timer = null;
    };
    const peek = (event: PointerEvent): void => {
      if (timer == null && event.pointerType === 'mouse' && !trail.isStill(event)) {
        timer = setTimeout(show, PAUSE_IN_MILLISECONDS, index);
      }
    };
    choice.addEventListener('click', forget, { signal });
    choice.addEventListener('pointerleave', leave, { signal });
    choice.addEventListener('pointermove', peek, { signal });
  }
}

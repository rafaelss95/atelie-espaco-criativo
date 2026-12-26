import { MouseTrail } from '#scripts/mouse-trail';

const PAUSE_IN_MILLISECONDS = 80;
const RETURN_IN_MILLISECONDS = 160;

export function startPhotoPeek(
  choices: ReadonlyArray<HTMLElement>,
  gallery: PeekedGallery,
  signal: AbortSignal,
): void {
  const places = new Map<EventTarget | null, number>(
    choices.map((choice, index) => [choice, index]),
  );
  const trail = new MouseTrail(signal);
  let timer: ReturnType<typeof setTimeout> | null = null;
  let restingChoice: EventTarget | null = null;
  const forget = (): void => {
    clearTimeout(timer ?? undefined);
  };
  const leave = (): void => {
    if (restingChoice != null) {
      forget();
      restingChoice = null;
      timer = setTimeout(() => {
        gallery.stopPeek();
      }, RETURN_IN_MILLISECONDS);
    }
  };
  const rest = (event: PointerEvent): void => {
    const { currentTarget, pointerType } = event;
    if (restingChoice !== currentTarget && pointerType === 'mouse' && !trail.isStill(event)) {
      forget();
      restingChoice = currentTarget;
      timer = setTimeout(() => {
        gallery.peek(places.get(currentTarget) ?? 0);
      }, PAUSE_IN_MILLISECONDS);
    }
  };
  for (const choice of choices) {
    choice.addEventListener('click', forget, { signal });
    choice.addEventListener('pointerleave', leave, { signal });
    choice.addEventListener('pointermove', rest, { signal });
  }
}

type PeekedGallery = { peek: (index: number) => void; stopPeek: () => void };

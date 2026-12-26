export class MouseTrail {
  #lastPlace = '';

  constructor(signal: AbortSignal) {
    const remember = (event: PointerEvent): void => {
      this.#lastPlace = placeOf(event);
    };
    document.addEventListener('pointerdown', remember, { signal });
    document.addEventListener('pointermove', remember, { signal });
  }

  isStill(event: PointerEvent): boolean {
    return placeOf(event) === this.#lastPlace;
  }
}

function placeOf({ clientX, clientY }: PointerEvent): string {
  return `${String(clientX)} ${String(clientY)}`;
}

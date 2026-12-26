const KEYBOARD_OPEN_RATIO = 0.85;
const WRITTEN_FIELD_SELECTOR = 'input[type="text"], textarea';

export function watchWriting({ form, onChange, signal }: Writing): void {
  let isPressed = false;
  let isWaiting = false;
  const press = (): void => {
    isPressed = true;
  };
  const release = (): void => {
    isPressed = false;
    if (isWaiting) {
      isWaiting = false;
      onChange(isWrittenField(document.activeElement));
    }
  };
  form.addEventListener(
    'focusin',
    ({ target }) => {
      onChange(isWrittenField(target));
    },
    { signal },
  );
  form.addEventListener(
    'focusout',
    ({ relatedTarget }) => {
      if (isPressed) {
        isWaiting = true;
      } else {
        onChange(isWrittenField(relatedTarget));
      }
    },
    { signal },
  );
  document.addEventListener('mousedown', press, { capture: true, signal });
  for (const end of ['dragend', 'mouseup']) {
    document.addEventListener(end, release, { capture: true, signal });
  }
  window.visualViewport?.addEventListener(
    'resize',
    ({ currentTarget }) => {
      const isOpen = currentTarget instanceof VisualViewport && isKeyboardOpen(currentTarget);
      onChange(isOpen && isWrittenField(document.activeElement));
    },
    { signal },
  );
}

function isKeyboardOpen({ height, scale }: VisualViewport): boolean {
  return height * scale < document.documentElement.clientHeight * KEYBOARD_OPEN_RATIO;
}

function isWrittenField(target: EventTarget | null): boolean {
  return target instanceof Element && target.matches(WRITTEN_FIELD_SELECTOR);
}

type Writing = {
  form: HTMLFormElement;
  onChange: (isWriting: boolean) => void;
  signal: AbortSignal;
};

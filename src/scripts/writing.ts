const KEYBOARD_OPEN_RATIO = 0.85;
const WRITTEN_FIELD_SELECTOR = 'input[type="text"], textarea';

export function watchWriting({ form, onChange, signal }: Writing): void {
  let isPressed = false;
  let isWaiting = false;
  const tell = (isWriting: boolean): void => {
    isWaiting = isPressed && !isWriting;
    if (!isWaiting) {
      onChange(isWriting);
    }
  };
  const press = (): void => {
    isPressed = true;
  };
  const release = (): void => {
    isPressed = false;
    if (isWaiting) {
      tell(false);
    }
  };
  form.addEventListener(
    'focusin',
    ({ target }) => {
      tell(isWrittenField(target));
    },
    { signal },
  );
  form.addEventListener(
    'focusout',
    ({ relatedTarget }) => {
      tell(isWrittenField(relatedTarget));
    },
    { signal },
  );
  document.addEventListener('mousedown', press, { capture: true, signal });
  for (const end of ['contextmenu', 'dragend', 'mouseup']) {
    document.addEventListener(end, release, { capture: true, signal });
  }
  window.visualViewport?.addEventListener(
    'resize',
    ({ currentTarget }) => {
      const isOpen = currentTarget instanceof VisualViewport && isKeyboardOpen(currentTarget);
      tell(isOpen && isWrittenField(document.activeElement));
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

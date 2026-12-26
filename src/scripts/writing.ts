const KEYBOARD_OPEN_RATIO = 0.85;
const WRITTEN_FIELD_SELECTOR = 'input[type="text"], textarea';

export function watchWriting({ form, onChange, signal }: Writing): void {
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
      onChange(isWrittenField(relatedTarget));
    },
    { signal },
  );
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

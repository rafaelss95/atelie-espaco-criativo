export const UNDO_TOAST_DURATION_IN_MILLISECONDS = 10_000;

type UndoToastOptions = {
  closeSelector: string;
  hasUndo: () => boolean;
  hideVisual: () => void;
  onClose?: () => void;
  onUndo: () => void;
  showVisual: () => void;
  undoSelector: string;
};

export function wireUndoToast(toast: HTMLElement | null, options: UndoToastOptions) {
  if (toast === null) {
    return { clear: () => {}, hide: () => {}, show: () => {} };
  }
  const host = toast;
  const { closeSelector, hasUndo, hideVisual, onClose, onUndo, showVisual, undoSelector } = options;
  let timer = 0;
  let isPaused = false;
  function undoButton() {
    return undoSelector ? host.querySelector(undoSelector) : null;
  }
  function focusOnUndo() {
    const undo = undoButton();
    return Boolean(undo && document.activeElement === undo);
  }
  function canAutoClose() {
    return hasUndo() && !focusOnUndo();
  }
  function clearTimer() {
    window.clearTimeout(timer);
    timer = 0;
  }
  function hide() {
    clearTimer();
    isPaused = false;
    hideVisual();
    onClose?.();
  }
  function scheduleClose() {
    clearTimer();
    if (isPaused) {
      return;
    }
    timer = window.setTimeout(() => {
      timer = 0;
      if (!hasUndo()) {
        hide();
        return;
      }
      if (canAutoClose()) {
        hide();
        return;
      }
      scheduleClose();
    }, UNDO_TOAST_DURATION_IN_MILLISECONDS);
  }
  function pause() {
    if (!hasUndo() || isPaused) {
      return;
    }
    isPaused = true;
    clearTimer();
  }
  function resume() {
    if (!hasUndo() || !isPaused) {
      return;
    }
    if (host.matches(":hover") || host.contains(document.activeElement)) {
      return;
    }
    isPaused = false;
    scheduleClose();
  }
  function show() {
    showVisual();
    isPaused = false;
    scheduleClose();
  }
  host.addEventListener("pointerenter", pause);
  host.addEventListener("pointerleave", resume);
  host.addEventListener("focusin", pause);
  host.addEventListener("focusout", (event: FocusEvent) => {
    const related = event.relatedTarget;
    if (related instanceof Node && host.contains(related)) {
      return;
    }
    resume();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pause();
      return;
    }
    resume();
  });
  undoButton()?.addEventListener("click", () => {
    onUndo();
    hide();
  });
  host.querySelector(closeSelector)?.addEventListener("click", () => {
    hide();
  });
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || host.hidden) {
        return;
      }
      if (focusOnUndo()) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      hide();
      event.preventDefault();
      event.stopPropagation();
    },
    true,
  );
  return { clearTimer, hide, pause, resume, scheduleClose, show };
}

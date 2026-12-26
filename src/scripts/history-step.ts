export const HISTORY_STEP_EVENT = 'history:step';
export const HISTORY_STEP_SCRIPT = `(${String(offerSteps).replaceAll(/\s*\n\s*/gu, ' ')})('${HISTORY_STEP_EVENT}');`;

function offerSteps(name: string): void {
  addEventListener('popstate', (event) => {
    if (!document.dispatchEvent(new Event(name, { cancelable: true }))) {
      event.stopImmediatePropagation();
    }
  });
}

import type { Page } from '#scripts/state';
import { findParts } from '#scripts/elements';

export function startRadioGroups({ signal }: Page): void {
  for (const group of findParts('radio-group', HTMLElement)) {
    const enliven = (): void => {
      for (const button of findParts('radio-button', HTMLElement, group)) {
        button.toggleAttribute('data-live', true);
      }
    };
    group.addEventListener('change', enliven, { once: true, signal });
  }
}

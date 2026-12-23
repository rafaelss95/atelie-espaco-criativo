import type { Store } from '#store/store-state.ts';
import { fieldValue, findPart, findParts } from '#store/store-elements.ts';

export function startLabelSize({ signal }: Store): void {
  const choice = findPart('label-size-choice', HTMLElement);
  if (choice == null) {
    return;
  }
  const update = (): void => {
    choice.dataset.size = chosenSize(choice) ?? choice.dataset.size;
  };
  choice.addEventListener('change', update, { signal });
  update();
}

function chosenSize(choice: HTMLElement): string | undefined {
  const chosen = fieldValue(choice, '[name=label-size]:checked');
  const panels = findParts('label-size-panel', HTMLElement, choice);
  return panels.find(({ dataset }) => dataset.choice === chosen)?.dataset.size;
}

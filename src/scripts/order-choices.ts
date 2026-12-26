import type { EventProperties } from '#scripts/visit-recorder';
import { chosenTotalInReais } from '#scripts/chosen-total';
import { findPart } from '#scripts/elements';
import { SchoolLabelOptionKind } from '#source/school-label-option-kind';

export function orderChoices(): EventProperties {
  const form = findPart('label-form', HTMLFormElement);
  if (form == null) {
    return {};
  }
  const { material } = form.dataset;
  const choices = Object.values(SchoolLabelOptionKind).flatMap((kind) => {
    const choice = chosenInput(form, `label-${kind}`)?.dataset.choice;
    return choice == null ? [] : [[kind, choice] as const];
  });
  return {
    ...(material != null && { material }),
    ...Object.fromEntries(choices),
    hasStudent: chosenInput(form, 'label-student') != null,
    totalInReais: chosenTotalInReais(form),
  };
}

function chosenInput(form: HTMLFormElement, name: string): HTMLInputElement | null {
  return form.querySelector<HTMLInputElement>(`[name=${name}]:checked`);
}

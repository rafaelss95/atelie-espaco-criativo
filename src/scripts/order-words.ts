import type { Page } from '#scripts/state';
import type { LabelText } from '#source/label-name-lines';
import { fieldValue, findPart } from '#scripts/elements';
import { properName, schoolClassName } from '#source/order-words';

const CLASS_FIELD = 'person-class';
const NAME_FIELD = 'person-name';
const SCHOOL_FIELD = 'person-school';
const labelFields = new Set([CLASS_FIELD, NAME_FIELD]);
const tidyByField = new Map([
  [CLASS_FIELD, schoolClassName],
  [NAME_FIELD, properName],
  [SCHOOL_FIELD, properName],
]);

export function hasOrderWords(): boolean {
  return Object.values(orderWords()).some((words) => words.length > 0);
}

export function isWrittenOnLabels(field: EventTarget | null): boolean {
  return field instanceof HTMLInputElement && labelFields.has(field.name);
}

export function orderSchool(): string {
  return properName(fieldValue(document, `[name=${SCHOOL_FIELD}]`));
}

export function orderWords(): LabelText {
  return {
    name: properName(fieldValue(document, `[name=${NAME_FIELD}]`)),
    schoolClass: schoolClassName(fieldValue(document, `[name=${CLASS_FIELD}]`)),
  };
}

export function startOrderWords({ signal }: Page): void {
  findPart('item-form', HTMLFormElement)?.addEventListener('change', tidyField, { signal });
}

function tidyField({ target }: Event): void {
  const field = target instanceof HTMLInputElement ? target : null;
  const tidy = tidyByField.get(field?.name ?? '');
  if (field != null && tidy != null) {
    field.value = tidy(field.value);
  }
}

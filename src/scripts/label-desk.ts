import type { Page } from '#scripts/state';
import { startDeskZoom } from '#scripts/desk-zoom';
import { fieldValue, findPart, findParts } from '#scripts/elements';
import { labelText, writeNames, writeWithFonts } from '#scripts/label-names';
import { orderWords } from '#scripts/order-words';
import { labelDeskNote } from '#source/copy';
import { LABEL_USES_OVERLAY_ID } from '#source/overlay';

const REPEATED_SPACE_PATTERN = /\s+/gu;

export function startLabelDesk({ signal }: Page): void {
  const desk = findPart('label-desk', HTMLElement);
  if (desk == null) {
    return;
  }
  const write = (): void => {
    writeOrder(desk);
  };
  const zoom = startDeskZoom(desk, signal);
  const openers = findParts('overlay-open', HTMLButtonElement).filter(
    ({ dataset }) => dataset.overlay === LABEL_USES_OVERLAY_ID,
  );
  for (const opener of openers) {
    const open = (): void => {
      zoom?.open(opener.dataset.mark ?? '');
      write();
      writeWithFonts(write).catch(reportError);
    };
    opener.addEventListener('click', open, { signal });
  }
}

function writeNote(desk: HTMLElement, isNamed: boolean): void {
  const nameHint = findPart('label-desk-name-hint', HTMLElement, desk);
  const note = findPart('label-desk-note', HTMLElement, desk);
  if (nameHint == null || note == null) {
    return;
  }
  nameHint.hidden = isNamed;
  note.hidden = !isNamed;
  note.textContent = labelDeskNote(
    fieldValue(document, '[name=label-theme]').replaceAll(REPEATED_SPACE_PATTERN, ' '),
  );
}

function writeOrder(desk: HTMLElement): void {
  const names = findPart('label-desk-names', SVGSVGElement, desk);
  if (names == null) {
    return;
  }
  writeNames(findParts('label-desk-name', SVGGElement, names), labelText(names.dataset));
  writeNote(desk, orderWords().name.length > 0);
}

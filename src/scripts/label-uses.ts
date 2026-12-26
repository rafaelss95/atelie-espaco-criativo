import type { Page } from '#scripts/state';
import { startDeskZoom } from '#scripts/desk-zoom';
import { currentDialog, nameDialogView } from '#scripts/dialog-history';
import { fieldValue, findPart, findParts } from '#scripts/elements';
import { labelText, writeNames, writeWithFonts } from '#scripts/label-names';
import { orderWords } from '#scripts/order-words';
import { labelUsesNote } from '#source/copy';
import { DIALOG_OPENING_EVENT } from '#source/dialog';

const REPEATED_SPACE_PATTERN = /\s+/gu;

export function startLabelUses({ signal }: Page): void {
  const desk = findPart('label-uses', HTMLElement);
  if (desk == null) {
    return;
  }
  const write = (): void => {
    writeOrder(desk);
  };
  const views = findParts('label-uses-option', HTMLInputElement, desk).map(
    ({ dataset }) => dataset,
  );
  const nameMark = (mark: string): void => {
    nameDialogView(views.find((view) => view.mark === mark)?.view ?? '');
  };
  const zoom = startDeskZoom(desk, nameMark, signal);
  const open = (): void => {
    const address = currentDialog();
    zoom?.open(views.find(({ view }) => view === address?.view)?.mark ?? '');
    write();
    writeWithFonts(write).catch(reportError);
  };
  desk.closest('dialog')?.addEventListener(DIALOG_OPENING_EVENT, open, { signal });
}

function writeNote(desk: HTMLElement, isNamed: boolean): void {
  const nameHint = findPart('label-uses-name-hint', HTMLElement, desk);
  const note = findPart('label-uses-note', HTMLElement, desk);
  if (nameHint == null || note == null) {
    return;
  }
  nameHint.hidden = isNamed;
  note.hidden = !isNamed;
  note.textContent = labelUsesNote(
    fieldValue(document, '[name=label-theme]').replaceAll(REPEATED_SPACE_PATTERN, ' '),
  );
}

function writeOrder(desk: HTMLElement): void {
  const names = findPart('label-uses-names', SVGSVGElement, desk);
  if (names == null) {
    return;
  }
  writeNames(findParts('label-uses-name', SVGGElement, names), labelText(names.dataset));
  writeNote(desk, orderWords().name.length > 0);
}

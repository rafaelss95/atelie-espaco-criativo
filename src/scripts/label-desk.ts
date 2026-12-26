import type { Page } from '#scripts/state';
import { startDeskZoom } from '#scripts/desk-zoom';
import { fieldValue, findPart, findParts } from '#scripts/elements';
import { labelText, writeNames, writeWithFonts } from '#scripts/label-names';
import { orderWords } from '#scripts/order-words';
import { currentOverlay, nameOverlayView } from '#scripts/overlay-history';
import { labelDeskNote } from '#source/copy';
import { OVERLAY_OPENING_EVENT } from '#source/overlay';

const REPEATED_SPACE_PATTERN = /\s+/gu;

export function startLabelDesk({ signal }: Page): void {
  const desk = findPart('label-desk', HTMLElement);
  if (desk == null) {
    return;
  }
  const write = (): void => {
    writeOrder(desk);
  };
  const views = findParts('label-desk-size', HTMLButtonElement, desk).map(({ dataset }) => dataset);
  const nameMark = (mark: string): void => {
    nameOverlayView(views.find((view) => view.mark === mark)?.view ?? '');
  };
  const zoom = startDeskZoom(desk, nameMark, signal);
  const open = (): void => {
    const address = currentOverlay();
    zoom?.open(views.find(({ view }) => view === address?.view)?.mark ?? '');
    write();
    writeWithFonts(write).catch(reportError);
  };
  desk.closest('dialog')?.addEventListener(OVERLAY_OPENING_EVENT, open, { signal });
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

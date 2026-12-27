import type { Page } from '#scripts/state';
import { fieldValue, findPart, findParts } from '#scripts/elements';
import { labelText, writeNames, writeWithFont } from '#scripts/label-names';
import { orderWords } from '#scripts/order-words';
import { labelUsesNote } from '#source/copy';

const REPEATED_SPACE_PATTERN = /\s+/gu;

export function startLabelPhotoNames({ signal }: Page): void {
  const galleries = findParts('label-gallery', HTMLElement);
  const write = (): void => {
    for (const gallery of galleries) {
      writeNames(findParts('label-use-name', SVGGElement, gallery), labelText(gallery.dataset));
      writeNotes(gallery);
    }
  };
  findPart('label-form', HTMLFormElement)?.addEventListener('input', write, { signal });
  writeWithFont(findPart('label-use-name', SVGGElement), write).catch(reportError);
}

function writeNotes(gallery: HTMLElement): void {
  const isNamed = orderWords().name.length > 0;
  const theme = fieldValue(document, '[name=label-theme]').replaceAll(REPEATED_SPACE_PATTERN, ' ');
  for (const text of findParts('gallery-text', HTMLElement, gallery)) {
    const hint = findPart('gallery-name-hint', HTMLElement, text);
    const note = findPart('gallery-note', HTMLElement, text);
    if (hint != null) {
      hint.hidden = isNamed;
    }
    if (note != null) {
      note.hidden = hint != null && !isNamed;
      note.textContent = labelUsesNote(theme);
    }
  }
}

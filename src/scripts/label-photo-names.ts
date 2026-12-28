import type { Page } from '#scripts/state';
import { fieldValue, findPart, findParts } from '#scripts/elements';
import { LabelNames, writeWithFont } from '#scripts/label-names';
import { orderWords } from '#scripts/order-words';
import { labelUsesNote } from '#source/copy';

const REPEATED_SPACE_PATTERN = /\s+/gu;

export function startLabelPhotoNames({ signal }: Page): void {
  const galleries = findParts('item-gallery', HTMLElement).map((gallery) => ({
    gallery,
    names: new LabelNames('item-use-name', gallery),
  }));
  const write = (): void => {
    for (const { gallery, names } of galleries) {
      names.write();
      writeNotes(gallery);
    }
  };
  const writeAgain = (): void => {
    for (const { names } of galleries) {
      names.forget();
    }
    write();
  };
  findPart('item-form', HTMLFormElement)?.addEventListener('input', write, { signal });
  writeWithFont(findPart('item-use-name', SVGGElement), writeAgain).catch(reportError);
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

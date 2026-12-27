import type { Page } from '#scripts/state';
import { findPart, findParts } from '#scripts/elements';
import { labelText, writeNames, writeWithFont } from '#scripts/label-names';

export function startStickerPiles({ signal }: Page): void {
  const form = findPart('label-form', HTMLFormElement);
  if (form == null) {
    return;
  }
  const piles = findParts('sticker-pile', HTMLElement, form);
  const write = (): void => {
    for (const pile of piles) {
      writeNames(findParts('sticker-name', SVGGElement, pile), labelText(pile.dataset));
    }
  };
  form.addEventListener('input', write, { signal });
  writeWithFont(findPart('sticker-name', SVGGElement, form), write).catch(reportError);
}

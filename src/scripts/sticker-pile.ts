import type { Page } from '#scripts/state';
import { findPart, findParts } from '#scripts/elements';
import { LabelNames, writeWithFont } from '#scripts/label-names';

export function startStickerPiles({ signal }: Page): void {
  const form = findPart('item-form', HTMLFormElement);
  if (form == null) {
    return;
  }
  const piles = findParts('sticker-pile', HTMLElement, form).map(
    (pile) => new LabelNames('sticker-name', pile),
  );
  const write = (): void => {
    for (const pile of piles) {
      pile.write();
    }
  };
  const writeAgain = (): void => {
    for (const pile of piles) {
      pile.forget();
    }
    write();
  };
  form.addEventListener('input', write, { signal });
  writeWithFont(findPart('sticker-name', SVGGElement, form), writeAgain).catch(reportError);
}

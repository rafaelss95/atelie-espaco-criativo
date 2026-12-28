import { numberOrNull } from '@rafaelss95/toolkit/parsed-number';
import type { Page } from '#scripts/state';
import type { LetteringSpot, WrittenLine } from '#source/lettering-lines';
import { findPart, findParts } from '#scripts/elements';
import { fontOf, labelText, widthMeter } from '#scripts/label-names';
import { hasOrderWords, isWrittenOnLabels } from '#scripts/order-words';
import { ItemGalleryPlace } from '#source/item-gallery-place';
import { letteringLines } from '#source/lettering-lines';

const LANGUAGE = 'pt-BR';
const emptyLine = { baseline: 0, size: 0, text: '' };

export function startLetteredPictures({ signal }: Page): void {
  const form = findPart('item-form', HTMLFormElement);
  const pictures = findParts('lettered-picture', HTMLElement).map(
    (element) => new LetteredPicture(element),
  );
  const write = (): void => {
    for (const picture of pictures) {
      picture.write();
    }
  };
  const writeField = ({ target }: Event): void => {
    if (isWrittenOnLabels(target)) {
      write();
    }
  };
  form?.addEventListener('focusin', writeField, { signal });
  form?.addEventListener('input', writeField, { signal });
  for (const picture of pictures) {
    picture.start(signal);
  }
  if (hasOrderWords()) {
    write();
  }
}

class LetteredPicture {
  readonly #element: HTMLElement;
  #fields: ReadonlyArray<LetteringField> = [];
  readonly #picture: HTMLImageElement | null;
  readonly #written = new Map<LetteringField, string>();

  constructor(element: HTMLElement) {
    this.#element = element;
    this.#picture = element.querySelector('img');
  }

  start(signal: AbortSignal): void {
    this.#picture?.addEventListener(
      'load',
      () => {
        this.#show();
      },
      { signal },
    );
  }

  write(): void {
    if (this.#element.hasAttribute('hidden')) {
      this.#element.removeAttribute('hidden');
      this.#loadPicture();
      this.#loadFont().catch(reportError);
    }
    const words = new Map(Object.entries(labelText(this.#element.dataset)));
    for (const field of this.#fields) {
      const text = words.get(field.word) ?? '';
      if (this.#written.get(field) !== text) {
        writeLayouts(field.layouts, text);
        this.#written.set(field, text);
      }
    }
    this.#show();
  }

  async #loadFont(): Promise<void> {
    const line = findPart('lettering-line', SVGTextElement, this.#element);
    if (line != null) {
      await document.fonts.load(fontOf(line));
    }
    const fields = findParts('lettering-field', SVGGElement, this.#element);
    this.#fields = fields.map((field) => letteringField(field));
    this.write();
  }

  #loadPicture(): void {
    if (this.#picture != null && this.#element.dataset.place === ItemGalleryPlace.PAGE) {
      this.#picture.loading = 'eager';
    }
  }

  #show(): void {
    const isLoaded = this.#picture != null && this.#picture.naturalWidth > 0;
    const isWritten = this.#fields.length > 0 && hasOrderWords();
    this.#element.toggleAttribute('data-shown', isLoaded && isWritten);
  }
}

function letteringField(field: SVGGElement): LetteringField {
  const layouts = findParts('lettering-layout', SVGGElement, field).map((layout) =>
    findParts('lettering-line', SVGTextElement, layout).map((element) => ({
      element,
      spot: letteringSpot(element),
    })),
  );
  return { layouts, word: field.dataset.field ?? '' };
}

function letteringSpot(line: SVGTextElement): LetteringSpot {
  const { middle, room, size } = line.dataset;
  const widthOf = widthMeter(line);
  return {
    middle: numberFrom(middle),
    room: numberFrom(room),
    size: numberFrom(size),
    widthOf: (text) => widthOf(printedText(line, text)),
  };
}

function numberFrom(text = ''): number {
  return numberOrNull(text) ?? 0;
}

function printedText(line: SVGTextElement, text: string): string {
  return line.dataset.uppercase == null ? text : text.toLocaleUpperCase(LANGUAGE);
}

function writeLayouts(layouts: ReadonlyArray<ReadonlyArray<LetteringLabel>>, text: string): void {
  const written = letteringLines(
    text,
    layouts.map((lines) => lines.map(({ spot }) => spot)),
  );
  for (const [layoutIndex, lines] of layouts.entries()) {
    for (const [index, { element }] of lines.entries()) {
      writeLine(element, written[layoutIndex]?.[index] ?? emptyLine);
    }
  }
}

function writeLine(element: SVGTextElement, { baseline, size, text }: WrittenLine): void {
  const curve = findPart('lettering-curve', SVGTextPathElement, element);
  element.setAttribute('font-size', String(size));
  if (curve == null) {
    element.setAttribute('y', String(baseline));
  }
  (curve ?? element).textContent = printedText(element, text);
}

type LetteringField = { layouts: ReadonlyArray<ReadonlyArray<LetteringLabel>>; word: string };

type LetteringLabel = { element: SVGTextElement; spot: LetteringSpot };

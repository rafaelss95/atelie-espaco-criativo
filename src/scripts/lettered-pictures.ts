import { numberOrNull } from '@rafaelss95/toolkit/parsed-number';
import type { Page } from '#scripts/state';
import type { LetteringSpot, WrittenLine } from '#source/lettering-lines';
import { findPart, findParts } from '#scripts/elements';
import { labelText, widthMeter } from '#scripts/label-names';
import { isWrittenOnLabels, orderWords } from '#scripts/order-words';
import { LabelGalleryPlace } from '#source/label-gallery-place';
import { letteringLines } from '#source/lettering-lines';

const LANGUAGE = 'pt-BR';
const FONT_SIZE_IN_PIXELS = 100;
const emptyLine = { baseline: 0, size: 0, text: '' };

export function startLetteredPictures({ signal }: Page): void {
  const form = findPart('label-form', HTMLFormElement);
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
      this.#loadFonts().catch(reportError);
    }
    const gallery = this.#element.closest<HTMLElement>('[data-part="label-gallery"]');
    const { name, schoolClass } = labelText(gallery?.dataset ?? {});
    for (const { isName, layouts } of this.#fields) {
      writeLayouts(layouts, isName ? name : schoolClass);
    }
    this.#show();
  }

  async #loadFonts(): Promise<void> {
    const lines = findParts('lettering-line', SVGTextElement, this.#element);
    const fonts = new Set(lines.map((line) => fontOf(line)));
    await Promise.all([...fonts].map((font) => document.fonts.load(font)));
    const fields = findParts('lettering-field', SVGGElement, this.#element);
    this.#fields = fields.map((field) => letteringField(field));
    this.write();
  }

  #loadPicture(): void {
    if (this.#picture != null && this.#element.dataset.place === LabelGalleryPlace.PAGE) {
      this.#picture.loading = 'eager';
    }
  }

  #show(): void {
    const isLoaded = this.#picture != null && this.#picture.naturalWidth > 0;
    const isWritten = this.#fields.length > 0 && hasOrderWords();
    this.#element.toggleAttribute('data-shown', isLoaded && isWritten);
  }
}

function fontOf(line: Element): string {
  const { fontFamily, fontWeight } = getComputedStyle(line);
  return `${fontWeight} ${String(FONT_SIZE_IN_PIXELS)}px ${fontFamily}`;
}

function hasOrderWords(): boolean {
  return Object.values(orderWords()).some((words) => words.length > 0);
}

function letteringField(field: SVGGElement): LetteringField {
  const layouts = findParts('lettering-layout', SVGGElement, field).map((layout) =>
    findParts('lettering-line', SVGTextElement, layout).map((element) => ({
      element,
      spot: letteringSpot(element),
    })),
  );
  return { isName: field.dataset.field === 'name', layouts };
}

function letteringSpot(line: SVGTextElement): LetteringSpot {
  const { middle, rise, room, size } = line.dataset;
  const widthOf = widthMeter(line);
  return {
    middle: numberFrom(middle),
    rise: numberFrom(rise),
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

type LetteringField = { isName: boolean; layouts: ReadonlyArray<ReadonlyArray<LetteringLabel>> };

type LetteringLabel = { element: SVGTextElement; spot: LetteringSpot };

import { numberFrom } from '@rafaelss95/toolkit/parsed-number';
import type { Spot } from '#scripts/capybara-figure';
import { drawing } from '#scripts/capybara-figure';
import { nameSheet } from '#source/written-name';

const dash = { gap: 20 } as const;
const edge = { past: 0.1 } as const;
const WHOLE_IN_PERCENT = 100;

export class NameLine {
  readonly letters: ReadonlyArray<ReadonlyArray<Stroke>>;
  readonly width: number;
  readonly #capybara: HTMLElement;
  readonly #root: HTMLElement;
  readonly #stage: HTMLElement;

  constructor({ capybara, root, stage }: NameLineParts) {
    this.#capybara = capybara;
    this.#root = root;
    this.#stage = stage;
    this.width = numberFrom(root.dataset.width);
    this.letters = [...root.querySelectorAll<SVGGElement>('[data-start]')].map((letter) =>
      [...letter.querySelectorAll('path')].map((path) => ({
        length: path.getTotalLength(),
        path,
        start: numberFrom(letter.dataset.start),
      })),
    );
  }

  clear(): void {
    this.#show();
    this.#root.style.removeProperty('clip-path');
    for (const { path } of this.letters.flat()) {
      path.style.setProperty('visibility', 'hidden');
    }
  }

  eraseFrom(across: number): void {
    const { corner, unit } = this.#place();
    const kept = Math.min((across - corner.across) / unit / this.width, 1);
    const cut = (kept > 0 ? 1 - kept : 1 + edge.past) * WHOLE_IN_PERCENT;
    this.#root.style.setProperty('clip-path', `inset(0 ${String(cut)}% 0 0)`);
  }

  hide(): void {
    this.#root.toggleAttribute('data-written', false);
  }

  reveal({ length, path }: Stroke, share: number): void {
    path.style.setProperty('stroke-dasharray', `${String(length)} ${String(length + dash.gap)}`);
    path.style.setProperty('stroke-dashoffset', String(length * (1 - share)));
    path.style.removeProperty('visibility');
  }

  settle(): void {
    this.#show();
    this.#root.style.removeProperty('clip-path');
    for (const { path } of this.letters.flat()) {
      path.removeAttribute('style');
    }
  }

  spotAt(across: number, down: number): Spot {
    const { corner, unit } = this.#place();
    return {
      across: corner.across + across * unit,
      down: corner.down + (down - nameSheet.top) * unit,
    };
  }

  spotOf({ length, path, start }: Stroke, share: number): Spot {
    const { x: across, y: down } = path.getPointAtLength(length * share);
    return this.spotAt(start + across, down);
  }

  #place(): Place {
    const scale = drawing.width / this.#capybara.offsetWidth;
    const start = cornerIn(this.#stage, this.#capybara);
    const { across, down } = cornerIn(this.#stage, this.#root);
    return {
      corner: { across: (across - start.across) * scale, down: (down - start.down) * scale },
      unit: (this.#root.offsetWidth * scale) / this.width,
    };
  }

  #show(): void {
    this.#root.toggleAttribute('data-written', true);
  }
}

function cornerIn(stage: HTMLElement, element: HTMLElement): Spot {
  const corner = { across: element.offsetLeft, down: element.offsetTop };
  let parent = element.offsetParent;
  while (parent instanceof HTMLElement && parent !== stage) {
    corner.across += parent.offsetLeft + parent.clientLeft;
    corner.down += parent.offsetTop + parent.clientTop;
    parent = parent.offsetParent;
  }
  return corner;
}

type NameLineParts = { capybara: HTMLElement; root: HTMLElement; stage: HTMLElement };

type Place = { corner: Spot; unit: number };

export type Stroke = { length: number; path: SVGPathElement; start: number };

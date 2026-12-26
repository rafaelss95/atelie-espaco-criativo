import type { Page } from '#scripts/state';
import { CapybaraFigure } from '#scripts/capybara-figure';
import { CapybaraWriter, startPose } from '#scripts/capybara-writer';
import { whileMotionIsWelcome, whileSceneLasts } from '#scripts/child-scene';
import { findPart, findParts } from '#scripts/elements';
import { NameLine } from '#scripts/name-line';
import { playEachVisit } from '#scripts/visits';

export function startCapybara(page: Page): void {
  const stage = findPart('blank-label', HTMLElement);
  const capybara = findPart('capybara', HTMLElement);
  if (stage == null || capybara == null) {
    return;
  }
  const arrival = arrive(capybara);
  const figure = new CapybaraFigure(capybara);
  whileMotionIsWelcome(page, (signal) => {
    const names = findParts('written-name', HTMLElement, stage).map(
      (root) => new NameLine({ capybara, root, stage }),
    );
    const [first] = names;
    if (first == null) {
      return;
    }
    signal.addEventListener('abort', () => {
      settle(figure, names);
    });
    wait(figure, names, first);
    playEachVisit({
      cue: stage,
      play: (visit) => {
        visit.addEventListener('abort', () => {
          if (!signal.aborted) {
            wait(figure, names, first);
          }
        });
        whileSceneLasts(visit, async () => {
          await arrival;
          await new CapybaraWriter(figure, first, visit).writeOften(names);
        }).catch(reportError);
      },
      ratio: 0.6,
      signal,
      stage,
    });
  });
}

async function arrive(capybara: HTMLElement): Promise<void> {
  capybara.toggleAttribute('data-waiting', true);
  const pictures = [...capybara.querySelectorAll('img')];
  await Promise.allSettled(pictures.map((picture) => picture.decode()));
  capybara.toggleAttribute('data-waiting', false);
}

function settle(figure: CapybaraFigure, names: ReadonlyArray<NameLine>): void {
  figure.settle();
  for (const [index, name] of names.entries()) {
    name.settle();
    if (index === 0) {
      name.show();
    } else {
      name.hide();
    }
  }
}

function wait(figure: CapybaraFigure, names: ReadonlyArray<NameLine>, first: NameLine): void {
  figure.draw(startPose(first));
  for (const name of names) {
    name.hide();
  }
}

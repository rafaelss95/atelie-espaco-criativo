import type { Page } from '#scripts/state';
import { CapybaraFigure } from '#scripts/capybara-figure';
import { CapybaraWriter, startPose } from '#scripts/capybara-writer';
import { whileMotionIsWelcome, whileSceneLasts } from '#scripts/child-scene';
import { findPart } from '#scripts/elements';
import { NameLine } from '#scripts/name-line';
import { playEachVisit } from '#scripts/visits';

export function startCapybara(page: Page): void {
  const stage = findPart('blank-label', HTMLElement);
  const capybara = findPart('capybara', HTMLElement);
  const root = findPart('written-name', HTMLElement);
  if (stage == null || capybara == null || root == null) {
    return;
  }
  const arrival = arrive(capybara);
  const figure = new CapybaraFigure(capybara);
  whileMotionIsWelcome(page, (signal) => {
    const name = new NameLine({ capybara, root, stage });
    signal.addEventListener('abort', () => {
      figure.settle();
      name.settle();
    });
    wait(figure, name);
    playEachVisit({
      cue: stage,
      play: (visit) => {
        visit.addEventListener('abort', () => {
          if (!signal.aborted) {
            wait(figure, name);
          }
        });
        whileSceneLasts(visit, async () => {
          await arrival;
          await new CapybaraWriter(figure, name, visit).writeOften();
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

function wait(figure: CapybaraFigure, name: NameLine): void {
  figure.draw(startPose(name));
  name.hide();
}

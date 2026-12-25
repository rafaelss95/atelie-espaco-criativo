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
  const figure = new CapybaraFigure(capybara);
  const pictures = [...capybara.querySelectorAll('img')];
  const arrival = Promise.allSettled(pictures.map((picture) => picture.decode()));
  capybara.toggleAttribute('data-waiting', true);
  void arrival.then(() => capybara.toggleAttribute('data-waiting', false));
  whileMotionIsWelcome(page, (signal) => {
    const names = findParts('written-name', HTMLElement, stage).map(
      (root) => new NameLine({ capybara, root, stage }),
    );
    const [first] = names;
    if (first == null) {
      return;
    }
    const wait = (): void => {
      for (const name of names) {
        name.hide();
      }
      figure.draw(startPose(first));
    };
    wait();
    signal.addEventListener('abort', () => {
      figure.settle();
      for (const name of names) {
        name.settle();
        name.hide();
      }
      first.show();
    });
    playEachVisit({
      cue: stage,
      play: (visit) => {
        visit.addEventListener('abort', () => {
          if (!signal.aborted) {
            wait();
          }
        });
        void whileSceneLasts(visit, async () => {
          await arrival;
          await new CapybaraWriter(figure, first, visit).writeOften(names);
        });
      },
      ratio: 0.6,
      signal,
      stage,
    });
  });
}

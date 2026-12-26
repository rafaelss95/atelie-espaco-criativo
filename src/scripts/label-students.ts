import type { SchoolChild } from '#scripts/child';
import type { Range } from '#scripts/child-poses';
import type { SceneManner } from '#scripts/child-scene';
import type { Page } from '#scripts/state';
import { playScene, whileMotionIsWelcome, whileSceneLasts } from '#scripts/child-scene';
import { findPart, findParts } from '#scripts/elements';
import { cheer, studentGestures } from '#scripts/label-student-gestures';

const cheerPauses = {
  left: { high: 0, low: 0 },
  right: { high: 110, low: 110 },
} as const satisfies Record<string, Range>;
const manner: SceneManner = {
  gesturePause: { high: 2000, low: 500 },
  gestures: studentGestures,
  isGreeting: true,
  leanInRadians: 0,
  startPause: { high: 700, low: 300 },
  talkPause: null,
  weights: { brows: 0, hop: 2, lean: 2, nod: 2, stretch: 1, tilt: 3, wave: 4 },
};

export function startLabelStudents(page: Page): void {
  const card = findPart('student-checkbox', HTMLElement);
  if (card == null) {
    return;
  }
  whileMotionIsWelcome(page, (signal) => {
    const children = findParts('label-students', HTMLElement, card).flatMap((stage) =>
      playScene({ manner, signal, stage }),
    );
    card.addEventListener(
      'change',
      ({ target }) => {
        if (target instanceof HTMLInputElement && target.checked) {
          for (const child of children) {
            whileSceneLasts(signal, () => cheerInTurn(child)).catch(reportError);
          }
        }
      },
      { signal },
    );
  });
}

async function cheerInTurn(child: SchoolChild): Promise<void> {
  await child.rest(child.toward > 0 ? cheerPauses.left : cheerPauses.right);
  await cheer(child);
}

import type { SchoolChild } from '#scripts/child';
import type { Range } from '#scripts/child-poses';
import type { SceneManner } from '#scripts/child-scene';
import type { Page } from '#scripts/state';
import { gestures } from '#scripts/child-gestures';
import { playScene, whileMotionIsWelcome } from '#scripts/child-scene';
import { findPart } from '#scripts/elements';
import { cheer, waveHand } from '#scripts/label-student-gestures';

const cheerPauses = {
  left: { high: 0, low: 0 },
  right: { high: 110, low: 110 },
} as const satisfies Record<string, Range>;
const manner: SceneManner = {
  gesturePause: { high: 2000, low: 500 },
  gestures: { ...gestures, wave: waveHand },
  isGreeting: true,
  leanInRadians: 0,
  startPause: { high: 700, low: 300 },
  talkPause: null,
  weights: { brows: 0, hop: 2, lean: 2, nod: 2, stretch: 1, tilt: 3, wave: 4 },
};

export function startLabelStudents(page: Page): void {
  const extra = findPart('label-extra', HTMLElement);
  const stage = findPart('label-students', HTMLElement);
  if (extra == null || stage == null) {
    return;
  }
  whileMotionIsWelcome(page, (signal) => {
    const children = playScene({ manner, signal, stage });
    extra.addEventListener(
      'change',
      ({ target }) => {
        if (target instanceof HTMLInputElement && target.checked) {
          for (const child of children) {
            void cheerInTurn(child, signal);
          }
        }
      },
      { signal },
    );
  });
}

async function cheerInTurn(child: SchoolChild, signal: AbortSignal): Promise<void> {
  try {
    await child.rest(child.toward > 0 ? cheerPauses.left : cheerPauses.right);
    await cheer(child);
  } catch (error) {
    if (!signal.aborted) {
      throw error;
    }
  }
}

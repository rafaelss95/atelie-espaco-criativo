import type { Locator, Page } from '@playwright/test';
import { boxOf, centerOf } from '#tests/browser/helpers/boxes';

const ACROSS = 'x';
const DOWN = 'y';
const STEPS_PER_SHARE = 5;

export async function dragAcross(part: Locator, shares: ReadonlyArray<number>): Promise<void> {
  const page = part.page();
  const session = await page.context().newCDPSession(page);
  const box = await boxOf(part);
  const { top } = centerOf(box);
  const [start = 0, ...ends] = shares;
  let left = box.x + box.width * start;
  await session.send('Input.dispatchTouchEvent', {
    touchPoints: [{ [ACROSS]: left, [DOWN]: top }],
    type: 'touchStart',
  });
  for (const end of ends) {
    const step = (box.x + box.width * end - left) / STEPS_PER_SHARE;
    for (let count = 0; count < STEPS_PER_SHARE; count += 1) {
      left += step;
      await session.send('Input.dispatchTouchEvent', {
        touchPoints: [{ [ACROSS]: left, [DOWN]: top }],
        type: 'touchMove',
      });
    }
  }
  await session.send('Input.dispatchTouchEvent', { touchPoints: [], type: 'touchEnd' });
  await session.detach();
}

export async function pinch(page: Page, pageScaleFactor: number): Promise<void> {
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setPageScaleFactor', { pageScaleFactor });
  await session.detach();
}

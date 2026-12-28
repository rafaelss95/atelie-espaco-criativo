import type { CDPSession, Locator, Page } from '@playwright/test';
import { boxOf, centerOf } from '#tests/browser/helpers/boxes';

const ACROSS = 'x';
const DOWN = 'y';
const HALF = 0.5;
const SLIP_IN_PIXELS = 10;
const STEPS_PER_SHARE = 5;

enum TouchType {
  END = 'touchEnd',
  MOVE = 'touchMove',
  START = 'touchStart',
}

export async function dragAcross(part: Locator, shares: ReadonlyArray<number>): Promise<void> {
  const page = part.page();
  const session = await page.context().newCDPSession(page);
  const box = await boxOf(part);
  const { top } = centerOf(box);
  const [start = 0, ...ends] = shares;
  let left = box.x + box.width * start;
  await touch(session, TouchType.START, [{ left, top }]);
  for (const end of ends) {
    const step = (box.x + box.width * end - left) / STEPS_PER_SHARE;
    for (let count = 0; count < STEPS_PER_SHARE; count += 1) {
      left += step;
      await touch(session, TouchType.MOVE, [{ left, top }]);
    }
  }
  await touch(session, TouchType.END, []);
  await session.detach();
}

export async function pinch(page: Page, pageScaleFactor: number): Promise<void> {
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setPageScaleFactor', { pageScaleFactor });
  await session.detach();
}

export async function spreadFingers(part: Locator, shares: ReadonlyArray<number>): Promise<void> {
  const page = part.page();
  const session = await page.context().newCDPSession(page);
  const box = await boxOf(part);
  const { left, top } = centerOf(box);
  const [start = 0, ...ends] = shares;
  let reach = box.width * start * HALF;
  await touch(session, TouchType.START, [{ left: left - reach - SLIP_IN_PIXELS, top }]);
  await touch(session, TouchType.MOVE, [{ left: left - reach, top }]);
  await touch(session, TouchType.START, fingersAround({ left, top }, reach));
  for (const end of ends) {
    const step = (box.width * end * HALF - reach) / STEPS_PER_SHARE;
    for (let count = 0; count < STEPS_PER_SHARE; count += 1) {
      reach += step;
      await touch(session, TouchType.MOVE, fingersAround({ left, top }, reach));
    }
  }
  await touch(session, TouchType.END, []);
  await session.detach();
}

function fingersAround({ left, top }: Finger, reach: number): ReadonlyArray<Finger> {
  return [
    { left: left - reach, top },
    { left: left + reach, top },
  ];
}

async function touch(
  session: CDPSession,
  type: TouchType,
  fingers: ReadonlyArray<Finger>,
): Promise<void> {
  const touchPoints = fingers.map(({ left, top }, id) => ({ [ACROSS]: left, [DOWN]: top, id }));
  await session.send('Input.dispatchTouchEvent', { touchPoints, type });
}

type Finger = { left: number; top: number };

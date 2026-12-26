import type { Locator } from '@playwright/test';
import { boxOf, centerOf } from '#tests/browser/helpers/boxes';

export async function dragAcross(part: Locator, shares: ReadonlyArray<number>): Promise<void> {
  const page = part.page();
  const session = await page.context().newCDPSession(page);
  const box = await boxOf(part);
  const { top } = centerOf(box);
  const [start = 0, ...ends] = shares;
  await session.send('Emulation.setEmitTouchEventsForMouse', {
    configuration: 'mobile',
    enabled: true,
  });
  await page.mouse.move(box.x + box.width * start, top);
  await page.mouse.down();
  for (const end of ends) {
    await page.mouse.move(box.x + box.width * end, top, { steps: 5 });
  }
  await page.mouse.up();
  await session.detach();
}

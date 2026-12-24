import type { Page } from '@playwright/test';

export const HOME_BAR_IN_PIXELS = 34;

export async function keepEdgesFree(page: Page, insets: ScreenEdges): Promise<void> {
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setSafeAreaInsetsOverride', { insets });
}

type ScreenEdges = { bottom?: number; left?: number; right?: number };

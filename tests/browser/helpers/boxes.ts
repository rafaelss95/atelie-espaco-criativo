import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { MissingBoxError } from '#tests/errors/missing-box-error';

const CENTER_RATIO = 0.5;
const EDGE_TOLERANCE_IN_PIXELS = 1;
const OVERLAP_TOLERANCE_IN_PIXELS = 2;

export async function boxesOf(locator: Locator): Promise<Box[]> {
  const items = await locator.filter({ visible: true }).all();
  return Promise.all(items.map((item) => boxOf(item)));
}

export async function boxOf(locator: Locator): Promise<Box> {
  const box = await locator.boundingBox();
  if (box == null) {
    throw new MissingBoxError(String(locator));
  }
  return box;
}

export function centerOf(box: Box): Point {
  return { left: box.x + box.width * CENTER_RATIO, top: box.y + box.height * CENTER_RATIO };
}

export function cursorAt(page: Page, point: Point): Promise<string> {
  return page.evaluate(({ left, top }) => {
    const pointed = document.elementFromPoint(left, top) ?? document.body;
    return getComputedStyle(pointed).cursor;
  }, point);
}

export async function expectAsWideAsPage(first: Locator, last: Locator): Promise<void> {
  const content = await boxOf(first.page().locator('[data-part="faq-layout"]'));
  const start = await boxOf(first);
  const end = await boxOf(last);
  expect(Math.abs(start.x - content.x)).toBeLessThanOrEqual(EDGE_TOLERANCE_IN_PIXELS);
  expect(Math.abs(end.x + end.width - content.x - content.width)).toBeLessThanOrEqual(
    EDGE_TOLERANCE_IN_PIXELS,
  );
}

export async function expectInsideScreen(locator: Locator): Promise<void> {
  const box = await boxOf(locator);
  const screen = await screenOf(locator.page());
  expect(box.x).toBeGreaterThanOrEqual(-EDGE_TOLERANCE_IN_PIXELS);
  expect(box.y).toBeGreaterThanOrEqual(-EDGE_TOLERANCE_IN_PIXELS);
  expect(box.x + box.width).toBeLessThanOrEqual(screen.width + EDGE_TOLERANCE_IN_PIXELS);
  expect(box.y + box.height).toBeLessThanOrEqual(screen.height + EDGE_TOLERANCE_IN_PIXELS);
}

export function horizontalOverflow(page: Page): Promise<number> {
  return page.getByRole('main').evaluate((element) => element.scrollWidth - element.clientWidth);
}

export function overlappingPairs(boxes: ReadonlyArray<NamedBox>): string[] {
  return boxes.flatMap((one, index) =>
    boxes
      .slice(index + 1)
      .flatMap((other) => (overlaps(one.box, other.box) ? [`${one.name} / ${other.name}`] : [])),
  );
}

export function overlaps(one: Box, other: Box): boolean {
  const width = Math.min(one.x + one.width, other.x + other.width) - Math.max(one.x, other.x);
  const height = Math.min(one.y + one.height, other.y + other.height) - Math.max(one.y, other.y);
  return width > OVERLAP_TOLERANCE_IN_PIXELS && height > OVERLAP_TOLERANCE_IN_PIXELS;
}

export function screenOf(page: Page): Promise<ScreenSize> {
  return page.evaluate(() => ({ height: innerHeight, width: innerWidth }));
}

export async function widthOf(part: Locator): Promise<number> {
  const { width } = await boxOf(part);
  return width;
}

export type Box = Extract<Awaited<ReturnType<Locator['boundingBox']>>, object>;

export type NamedBox = { box: Box; name: string };

type Point = { left: number; top: number };

type ScreenSize = { height: number; width: number };

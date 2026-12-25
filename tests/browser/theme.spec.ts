import { expect, test } from '@playwright/test';
import { settlePage } from '#tests/browser/helpers/motion';

const LOOKS_OF_A_CHANGE = 2;
const WATCH_IN_MILLISECONDS = 500;

for (const path of ['/', '/catalogo/kit-basico']) {
  test(`every color changes at once with the theme on ${path}`, async ({ page }) => {
    await page.goto(path);
    const themeSwitch = page.getByRole('switch');
    await themeSwitch.hover();
    await settlePage(page);
    const [looks] = await Promise.all([
      page.locator('body').evaluate(watchLooks, WATCH_IN_MILLISECONDS),
      themeSwitch.click(),
    ]);
    expect(looks.some(({ count }) => count === LOOKS_OF_A_CHANGE)).toBe(true);
    expect(looks.filter(({ count }) => count > LOOKS_OF_A_CHANGE)).toStrictEqual([]);
  });
}

function watchLooks(body: Element, duration: number): Promise<Look[]> {
  const { promise, resolve } = Promise.withResolvers<Look[]>();
  const looks = new Map([...body.querySelectorAll('*')].map((part) => [part, new Set<string>()]));
  let startTime = 0;
  const readLooks = (): void => {
    for (const [part, seen] of looks) {
      const { backgroundColor, borderTopColor, color } = getComputedStyle(part);
      seen.add([backgroundColor, borderTopColor, color].join(' '));
    }
  };
  const measure = (): void => {
    readLooks();
    if (performance.now() - startTime < duration) {
      requestAnimationFrame(measure);
      return;
    }
    resolve(
      Array.from(looks, ([part, seen]) => ({
        count: seen.size,
        part: part.getAttribute('class') ?? part.tagName,
      })),
    );
  };
  document.addEventListener(
    'click',
    () => {
      readLooks();
      startTime = performance.now();
      requestAnimationFrame(measure);
    },
    { capture: true, once: true },
  );
  return promise;
}

type Look = { count: number; part: string };

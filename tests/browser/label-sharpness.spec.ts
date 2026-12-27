import { expect, test } from '@playwright/test';
import { largePhoneViewport } from '#tests/browser/helpers/viewports';

const pictures = [
  {
    part: '[data-part="student-checkbox"] .student-checkbox-pictures-labels',
    path: '/catalogo/kit-basico',
  },
  { part: '[data-part="student-section"] .label-with-student-paper', path: '/' },
];

test.use({ deviceScaleFactor: 3, viewport: largePhoneViewport });

for (const { part, path } of pictures) {
  test(`the labels beside the children fill every point of a sharp phone on ${path} @no-tablet`, async ({
    page,
  }) => {
    await page.goto(path);
    const labels = page.locator(part);
    await expect(labels).not.toHaveCount(0);
    for (const label of await labels.all()) {
      await label.scrollIntoViewIfNeeded();
      await expect.poll(() => label.evaluate(pointsShort)).toBeLessThanOrEqual(0);
    }
  });
}

function pointsShort(label: Element): number {
  if (!(label instanceof HTMLImageElement) || label.currentSrc.length === 0) {
    return Infinity;
  }
  const { pathname } = new URL(label.currentSrc);
  const choices = [...(label.parentElement?.querySelectorAll('source, img') ?? [])].flatMap(
    (choice) => (choice.getAttribute('srcset') ?? '').split(','),
  );
  const choice = choices.find((text) => text.includes(pathname)) ?? '';
  const width = Number(choice.trim().split(' ').at(-1)?.replace('w', ''));
  return label.offsetWidth * devicePixelRatio - width;
}

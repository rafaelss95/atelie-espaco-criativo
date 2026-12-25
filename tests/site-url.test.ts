import { expect, test } from 'vitest';
import { shop } from '#source/shop';
import { shareImageUrl, siteUrl } from '#source/site-url';

const SHARE_IMAGE_PATH = '/assets/back-to-school-share.jpg';

test('builds every address of the site from the official one', () => {
  expect(siteUrl('/produtos/kit-basico')).toBe(`${shop.website}/produtos/kit-basico`);
});

test.each([undefined, 'main'])(
  'shares the picture of the official site on the branch %s',
  (branch) => {
    expect(shareImageUrl(branch)).toBe(`${shop.website}${SHARE_IMAGE_PATH}`);
  },
);

test('shares the picture of the preview itself', () => {
  expect(shareImageUrl('cursor/new-Look')).toBe(
    `https://cursor-new-look-${shop.workerHost}${SHARE_IMAGE_PATH}`,
  );
});

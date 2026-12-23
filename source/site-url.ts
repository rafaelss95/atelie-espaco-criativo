import { shop } from '#source/shop.ts';

export const SHARE_IMAGE_URL = siteUrl('/assets/back-to-school-share.jpg');

export function siteUrl(path: string): string {
  return new URL(path, shop.website).href;
}

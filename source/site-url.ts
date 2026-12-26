import { isPreviewBuild } from '#source/preview-build';
import { shop } from '#source/shop';

const SHARE_IMAGE_PATH = '/assets/back-to-school-share.jpg';
const SEPARATOR_PATTERN = /[^a-z0-9]+/gu;

export function shareImageUrl(branch: string | undefined): string {
  return isPreviewBuild(branch)
    ? new URL(SHARE_IMAGE_PATH, previewWebsite(branch)).href
    : siteUrl(SHARE_IMAGE_PATH);
}

export function siteUrl(path: string): string {
  return new URL(path, shop.website).href;
}

function previewWebsite(branch: string): string {
  return `https://${branch.toLowerCase().replaceAll(SEPARATOR_PATTERN, '-')}-${shop.workerHost}`;
}

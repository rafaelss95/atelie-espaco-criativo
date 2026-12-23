export const addresses = {
  instagram: 'https://instagram.com',
  site: 'https://atelie.espacocriativo.workers.dev',
  whatsapp: 'https://wa.me',
} as const;

export const shareImageUrl = siteUrl('/assets/back-to-school-share.jpg');

export function siteUrl(path: string): string {
  return new URL(path, addresses.site).href;
}

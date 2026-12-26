import { addressText } from '#source/shop';

export function shopMapHref(): string {
  const url = new URL('https://www.google.com/maps/search/?api=1');
  url.searchParams.set('query', addressText());
  return url.href;
}

import { OverlayRoute } from '#source/overlay';

const routes = Object.values(OverlayRoute);

export function overlayAddressFrom(href: string): OverlayAddress | null {
  const { searchParams } = new URL(href);
  const route = routes.find((name) => searchParams.has(name));
  return route == null ? null : { route, view: searchParams.get(route) ?? '' };
}

export function overlayHref(href: string, { route, view }: OverlayAddress): string {
  const url = new URL(pageHref(href));
  const word = view.length === 0 ? route : `${route}=${view}`;
  url.search = url.search.length === 0 ? word : `${url.search}&${word}`;
  return url.href;
}

export function pageHref(href: string): string {
  const url = new URL(href);
  for (const route of routes) {
    url.searchParams.delete(route);
  }
  return url.href;
}

export type OverlayAddress = { route: string; view: string };

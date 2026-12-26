import { DialogRoute } from '#source/dialog';

const routes = Object.values(DialogRoute);

export function dialogAddressFrom(href: string): DialogAddress | null {
  const { searchParams } = new URL(href);
  const route = routes.find((name) => searchParams.has(name));
  return route == null ? null : { route, view: searchParams.get(route) ?? '' };
}

export function dialogHref(href: string, { route, view }: DialogAddress): string {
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

export type DialogAddress = { route: string; view: string };

import { findPart } from '#scripts/elements.ts';

export function shownLabel(): ShownLabel | null {
  const detail = findPart('label-detail', HTMLElement);
  const name = findPart('label-title', HTMLElement)?.textContent.trim();
  const { price, slug } = detail?.dataset ?? {};
  if (name == null || price == null || slug == null) {
    return null;
  }
  return { name, priceInReais: Number(price), slug };
}

export type ShownLabel = { name: string; priceInReais: number; slug: string };

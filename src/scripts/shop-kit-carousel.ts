import type { Shop } from '#shop/shop-state.ts';
import { startCarousel } from '#shop/shop-carousel.ts';
import { findPart, findParts } from '#shop/shop-elements.ts';

export function startKitCarousel(shop: Shop): void {
  const carousel = findPart('kit-carousel', HTMLElement);
  if (carousel == null) {
    return;
  }
  const mark = (): void => {
    markLeadingKit(carousel);
  };
  carousel.addEventListener('scroll', mark, { passive: true, signal: shop.signal });
  startCarousel(shop, carousel, mark);
}

function distanceFromStart(carousel: HTMLElement, card: Element): number {
  return Math.abs(card.getBoundingClientRect().left - carousel.getBoundingClientRect().left);
}

function markLeadingKit(carousel: HTMLElement): void {
  const [leading] = [...carousel.querySelectorAll<HTMLElement>('[data-position]')].toSorted(
    (one, other) => distanceFromStart(carousel, one) - distanceFromStart(carousel, other),
  );
  for (const [index, dot] of findParts('kit-dot', HTMLElement).entries()) {
    dot.toggleAttribute('data-current', String(index) === leading?.dataset.position);
  }
}

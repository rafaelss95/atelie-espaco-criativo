import type { Shop } from '#shop/shop-state.ts';
import { findParts } from '#shop/shop-elements.ts';
import { productOrderText, refreshOrderLinks } from '#shop/shop-order-text.ts';
import { shareKitGreeting } from '#source/copy.ts';
import { whatsappMeHref } from '#source/store.ts';

export function startWhatsAppLinks(shop: Shop): void {
  const { signal } = shop;
  for (const link of findParts('share-link', HTMLAnchorElement)) {
    const target =
      link.dataset.share == null ? location.href : new URL(link.dataset.share, location.href).href;
    link.href = whatsappMeHref(shareKitGreeting(target));
  }
  for (const link of findParts('product-order-link', HTMLAnchorElement)) {
    const detail = link.closest<HTMLElement>('[data-part="product-detail"]');
    if (detail == null) {
      continue;
    }
    const update = (): void => {
      link.href = whatsappMeHref(productOrderText(shop.state, detail));
      refreshOrderLinks(shop);
    };
    detail.addEventListener('input', update, { signal });
    detail.addEventListener('change', update, { signal });
    link.addEventListener('click', update, { signal });
    update();
  }
}

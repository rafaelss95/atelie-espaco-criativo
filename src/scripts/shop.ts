import { startBuyButtons } from '#shop/shop-buy.ts';
import { startCartPanel } from '#shop/shop-cart-panel.ts';
import { startCartRows } from '#shop/shop-cart-rows.ts';
import { loadCart } from '#shop/shop-cart-store.ts';
import { renderCart } from '#shop/shop-cart-view.ts';
import { hydrateCategories, startCatalogFilters } from '#shop/shop-catalog-filters.ts';
import { enableCheckoutButtons } from '#shop/shop-checkout.ts';
import { startChosenPrice } from '#shop/shop-chosen-price.ts';
import { restoreCoupon, startCouponFields } from '#shop/shop-coupon.ts';
import { clearMovedBubbles, startDisabledReasons } from '#shop/shop-disabled-reasons.ts';
import { findPart, findParts } from '#shop/shop-elements.ts';
import { startEventDates } from '#shop/shop-event-dates.ts';
import { startFaq } from '#shop/shop-faq.ts';
import { hydrateFeedbacks } from '#shop/shop-feedbacks.ts';
import { startFloats } from '#shop/shop-floats.ts';
import { startKitCarousel } from '#shop/shop-kit-carousel.ts';
import { startWhatsAppLinks } from '#shop/shop-links.ts';
import { startNavigation } from '#shop/shop-navigation.ts';
import { refreshOrderLinks } from '#shop/shop-order-text.ts';
import { startOverlays } from '#shop/shop-overlays.ts';
import { syncPriceOffers } from '#shop/shop-price-offers.ts';
import { hydrateProductPage, startProductGallery } from '#shop/shop-product-page.ts';
import { hydrateCatalogProducts } from '#shop/shop-products.ts';
import { startReveal } from '#shop/shop-reveal.ts';
import { cartElements, createShopState } from '#shop/shop-state.ts';
import { startTheme } from '#shop/shop-theme.ts';
import { startPageTooltip } from '#shop/shop-tooltips.ts';

let bootedBody: HTMLElement | null = null;
let session: AbortController | null = null;

function bootShop(): void {
  if (bootedBody === document.body) {
    return;
  }
  bootedBody = document.body;
  session?.abort();
  session = new AbortController();
  showWebFont();
  keepOneCartPanel();
  startPage(session.signal);
}

function keepOneCartPanel(): void {
  const panels = findParts('cart-panel', HTMLElement);
  const kept =
    panels.find((panel) => panel.parentElement === document.documentElement) ?? panels.at(0);
  for (const panel of panels) {
    if (panel === kept) {
      continue;
    }
    panel.remove();
  }
  if (kept != null && kept.parentElement !== document.documentElement) {
    document.documentElement.append(kept);
  }
}

function showWebFont(): void {
  findPart('font-stylesheet', HTMLLinkElement)?.setAttribute('media', 'all');
}

function startPage(signal: AbortSignal): void {
  if (document.body.dataset.shop !== 'true') {
    return;
  }
  const shop = { elements: cartElements(), signal, state: createShopState() };
  clearMovedBubbles();
  startDisabledReasons(signal);
  const year = findPart('year', HTMLElement);
  if (year != null) {
    year.textContent = String(new Date().getFullYear());
  }
  shop.state.cart = loadCart();
  shop.state.isReady = true;
  for (const start of [
    startPageTooltip,
    startCartPanel,
    startCartRows,
    startTheme,
    startNavigation,
    startReveal,
    startCatalogFilters,
    startWhatsAppLinks,
    startEventDates,
    startCouponFields,
    startChosenPrice,
    startBuyButtons,
    startProductGallery,
    startFloats,
    startFaq,
    startKitCarousel,
    startOverlays,
  ]) {
    start(shop);
  }
  syncPriceOffers();
  renderCart(shop);
  refreshOrderLinks(shop);
  enableCheckoutButtons(shop);
  document.body.dataset.shopReady = 'true';
  void restoreCoupon(shop);
  void hydrateCatalogProducts(shop);
  void hydrateProductPage(shop);
  void hydrateCategories();
  void hydrateFeedbacks(shop);
}

document.addEventListener('astro:page-load', bootShop);
bootShop();

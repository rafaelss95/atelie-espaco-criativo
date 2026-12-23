import type { Shop } from '#shop/shop-state.ts';
import { startChildren } from '#shop/shop-children.ts';
import { startChosenPrice } from '#shop/shop-chosen-price.ts';
import { findPart } from '#shop/shop-elements.ts';
import { startFaqChildren } from '#shop/shop-faq-children.ts';
import { startFaq } from '#shop/shop-faq.ts';
import { hydrateFeedbacks } from '#shop/shop-feedbacks.ts';
import { startFloatingChat } from '#shop/shop-floating-chat.ts';
import { startFloats } from '#shop/shop-floats.ts';
import { startKitCarousel } from '#shop/shop-kit-carousel.ts';
import { startLabelSize } from '#shop/shop-label-size.ts';
import { startNavigation } from '#shop/shop-navigation.ts';
import { startOrderLinks } from '#shop/shop-order-text.ts';
import { startOverlays } from '#shop/shop-overlays.ts';
import { startProcess } from '#shop/shop-process.ts';
import { returnToPlace } from '#shop/shop-return.ts';
import { startReveal } from '#shop/shop-reveal.ts';
import { createShopState, shopElements } from '#shop/shop-state.ts';
import { startTheme } from '#shop/shop-theme.ts';
import { startPageTooltip } from '#shop/shop-tooltips.ts';
import { ownerAgeInYears } from '#source/owner-age.ts';

let bootedBody: HTMLElement | null = null;
let session: AbortController | null = null;

function bootShop(): void {
  if (bootedBody === document.body) {
    return;
  }
  bootedBody = document.body;
  session?.abort();
  session = new AbortController();
  startPage(session.signal);
}

async function fillFeedbacks(shop: Shop, settle: () => void): Promise<void> {
  await hydrateFeedbacks(shop);
  settle();
}

function startPage(signal: AbortSignal): void {
  if (document.body.dataset.shop !== 'true') {
    return;
  }
  const shop = { elements: shopElements(), signal, state: createShopState() };
  const year = findPart('year', HTMLElement);
  if (year != null) {
    year.textContent = String(new Date().getFullYear());
  }
  const ownerAge = findPart('owner-age', HTMLElement);
  if (ownerAge != null) {
    ownerAge.textContent = String(ownerAgeInYears(new Date()));
  }
  for (const start of [
    startPageTooltip,
    startTheme,
    startNavigation,
    startReveal,
    startChildren,
    startProcess,
    startOrderLinks,
    startChosenPrice,
    startFloatingChat,
    startFloats,
    startFaq,
    startFaqChildren,
    startKitCarousel,
    startLabelSize,
    startOverlays,
  ]) {
    start(shop);
  }
  const settle = returnToPlace(shop);
  document.body.dataset.shopReady = 'true';
  void fillFeedbacks(shop, settle);
}

document.addEventListener('astro:after-swap', bootShop);
document.addEventListener('astro:page-load', bootShop);
bootShop();

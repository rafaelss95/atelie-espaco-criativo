import type { Store } from '#store/store-state.ts';
import { ownerAgeInYears } from '#source/owner-age.ts';
import { startChildren } from '#store/store-children.ts';
import { startChosenPrice } from '#store/store-chosen-price.ts';
import { findPart } from '#store/store-elements.ts';
import { startFaqChildren } from '#store/store-faq-children.ts';
import { startFaq } from '#store/store-faq.ts';
import { hydrateFeedbacks } from '#store/store-feedbacks.ts';
import { startFloatingChat } from '#store/store-floating-chat.ts';
import { startFloats } from '#store/store-floats.ts';
import { startKitCarousel } from '#store/store-kit-carousel.ts';
import { startLabelSize } from '#store/store-label-size.ts';
import { startNavigation } from '#store/store-navigation.ts';
import { startOrderLinks } from '#store/store-order-text.ts';
import { startOverlays } from '#store/store-overlays.ts';
import { startProcess } from '#store/store-process.ts';
import { returnToPlace } from '#store/store-return.ts';
import { startReveal } from '#store/store-reveal.ts';
import { createStoreState, storeElements } from '#store/store-state.ts';
import { startTheme } from '#store/store-theme.ts';
import { startPageTooltip } from '#store/store-tooltips.ts';

let bootedBody: HTMLElement | null = null;
let session: AbortController | null = null;

function bootStore(): void {
  if (bootedBody === document.body) {
    return;
  }
  bootedBody = document.body;
  session?.abort();
  session = new AbortController();
  startPage(session.signal);
}

async function fillFeedbacks(store: Store, settle: () => void): Promise<void> {
  await hydrateFeedbacks(store);
  settle();
}

function startPage(signal: AbortSignal): void {
  if (document.body.dataset.store !== 'true') {
    return;
  }
  const store = { elements: storeElements(), signal, state: createStoreState() };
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
    start(store);
  }
  const settle = returnToPlace(store);
  document.body.dataset.storeReady = 'true';
  void fillFeedbacks(store, settle);
}

document.addEventListener('astro:after-swap', bootStore);
document.addEventListener('astro:page-load', bootStore);
bootStore();

import type { Page } from '#scripts/state.ts';
import { startChildren } from '#scripts/children.ts';
import { startChosenPrice } from '#scripts/chosen-price.ts';
import { findPart } from '#scripts/elements.ts';
import { startFaqChildren } from '#scripts/faq-children.ts';
import { startFaq } from '#scripts/faq.ts';
import { hydrateFeedbacks } from '#scripts/feedbacks.ts';
import { startFloatingChat } from '#scripts/floating-chat.ts';
import { startFloats } from '#scripts/floats.ts';
import { startKitCarousel } from '#scripts/kit-carousel.ts';
import { startLabelSize } from '#scripts/label-size.ts';
import { startMetrics } from '#scripts/metrics.ts';
import { startNavigation } from '#scripts/navigation.ts';
import { startOrderLinks } from '#scripts/order-text.ts';
import { startOverlays } from '#scripts/overlays.ts';
import { startProcess } from '#scripts/process.ts';
import { returnToPlace } from '#scripts/return.ts';
import { startReveal } from '#scripts/reveal.ts';
import { createPageState, pageElements } from '#scripts/state.ts';
import { startTheme } from '#scripts/theme.ts';
import { startPageTooltip } from '#scripts/tooltips.ts';
import { ownerAgeInYears } from '#source/shop.ts';

let bootedBody: HTMLElement | null = null;
let session: AbortController | null = null;

function bootPage(): void {
  if (bootedBody === document.body) {
    return;
  }
  bootedBody = document.body;
  session?.abort();
  session = new AbortController();
  startPage(session.signal);
}

async function fillFeedbacks(page: Page, settle: () => void): Promise<void> {
  await hydrateFeedbacks(page);
  settle();
}

function startPage(signal: AbortSignal): void {
  if (document.body.dataset.page !== 'true') {
    return;
  }
  const page = { elements: pageElements(), signal, state: createPageState() };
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
    startMetrics,
  ]) {
    start(page);
  }
  const settle = returnToPlace(page);
  document.body.dataset.pageReady = 'true';
  void fillFeedbacks(page, settle);
}

document.addEventListener('astro:after-swap', bootPage);
document.addEventListener('astro:page-load', bootPage);
bootPage();

import type { Page } from '#scripts/state';
import { startChildren } from '#scripts/children';
import { startChoiceCards } from '#scripts/choice-cards';
import { startChosenTotal } from '#scripts/chosen-total';
import { findPart } from '#scripts/elements';
import { startFaq } from '#scripts/faq';
import { startFaqChildren } from '#scripts/faq-children';
import { hydrateFeedbacks } from '#scripts/feedbacks';
import { startFloatingChat } from '#scripts/floating-chat';
import { startFloats } from '#scripts/floats';
import { startKitCarousel } from '#scripts/kit-carousel';
import { startLabelDesk } from '#scripts/label-desk';
import { startLabelStudents } from '#scripts/label-students';
import { startMetrics } from '#scripts/metrics';
import { startNavigation } from '#scripts/navigation';
import { startOrderBar } from '#scripts/order-bar';
import { startOrderLinks } from '#scripts/order-text';
import { startOverlays } from '#scripts/overlays';
import { startProcess } from '#scripts/process';
import { returnToPlace } from '#scripts/return';
import { startReveal } from '#scripts/reveal';
import { createPageState, pageElements } from '#scripts/state';
import { startTheme } from '#scripts/theme';
import { startPageTooltip } from '#scripts/tooltips';
import { ownerAgeInYears } from '#source/shop';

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
    startOrderBar,
    startChoiceCards,
    startChosenTotal,
    startOrderLinks,
    startFloatingChat,
    startFloats,
    startFaq,
    startFaqChildren,
    startKitCarousel,
    startLabelDesk,
    startLabelStudents,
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

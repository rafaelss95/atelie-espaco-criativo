import type { Page } from '#scripts/state';
import { startCapybara } from '#scripts/capybara';
import { startChildren } from '#scripts/children';
import { startChosenTotal } from '#scripts/chosen-total';
import { findPart } from '#scripts/elements';
import { startFaq } from '#scripts/faq';
import { startFaqChildren } from '#scripts/faq-children';
import { hydrateFeedbacks } from '#scripts/feedbacks';
import { startFloats } from '#scripts/floats';
import { startKitCarousel } from '#scripts/kit-carousel';
import { startLabelDesk } from '#scripts/label-desk';
import { startLabelStudents } from '#scripts/label-students';
import { startLabelTalk } from '#scripts/label-talk';
import { startMetrics } from '#scripts/metrics';
import { startNavigation } from '#scripts/navigation';
import { startOrderBar } from '#scripts/order-bar';
import { startOrderLinks } from '#scripts/order-text';
import { startOrderWords } from '#scripts/order-words';
import { startOverlays } from '#scripts/overlays';
import { startLabelPictures } from '#scripts/picture-loading';
import { startProcess } from '#scripts/process';
import { startRadioGroups } from '#scripts/radio-groups';
import { startRest } from '#scripts/rest';
import { returnToPlace } from '#scripts/return';
import { startReveal } from '#scripts/reveal';
import { startStickerPiles } from '#scripts/sticker-pile';
import { startTheme } from '#scripts/theme';
import { startPageTooltip } from '#scripts/tooltips';
import { ownerAgeInYears } from '#source/shop';

let session: AbortController | null = null;

function bootPage(): void {
  session?.abort();
  session = new AbortController();
  startPage(session.signal);
}

async function fillFeedbacks(page: Page, settle: () => void): Promise<void> {
  await hydrateFeedbacks(page);
  settle();
}

function startPage(signal: AbortSignal): void {
  const page = { signal, state: { isFaqMoving: false, isFooterHeld: false } };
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
    startRest,
    startChildren,
    startLabelPictures,
    startProcess,
    startOrderBar,
    startRadioGroups,
    startChosenTotal,
    startOrderLinks,
    startOrderWords,
    startStickerPiles,
    startFloats,
    startFaq,
    startFaqChildren,
    startKitCarousel,
    startLabelDesk,
    startLabelStudents,
    startLabelTalk,
    startCapybara,
    startOverlays,
    startMetrics,
  ]) {
    start(page);
  }
  const settle = returnToPlace(page);
  document.body.dataset.pageReady = 'true';
  fillFeedbacks(page, settle).catch(reportError);
}

document.addEventListener('astro:after-swap', bootPage);
bootPage();

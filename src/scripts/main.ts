import { calendarDateFrom } from '@rafaelss95/toolkit/parsed-date';
import type { Page } from '#scripts/state';
import { startCapybara } from '#scripts/capybara';
import { startChildren } from '#scripts/children';
import { startChosenTotal } from '#scripts/chosen-total';
import { startDialogs } from '#scripts/dialogs';
import { findPart } from '#scripts/elements';
import { startFaq } from '#scripts/faq';
import { startFaqChildren } from '#scripts/faq-children';
import { hydrateFeedbacks } from '#scripts/feedbacks';
import { startFloats } from '#scripts/floats';
import { startKitCarousel } from '#scripts/kit-carousel';
import { startLabelGalleries } from '#scripts/label-galleries';
import { startLabelPhotoNames } from '#scripts/label-photo-names';
import { startLabelStudents } from '#scripts/label-students';
import { startLabelTalk } from '#scripts/label-talk';
import { startLetteredPictures } from '#scripts/lettered-pictures';
import { startMetrics } from '#scripts/metrics';
import { startNavigation } from '#scripts/navigation';
import { startOrderBar } from '#scripts/order-bar';
import { startOrderLinks } from '#scripts/order-text';
import { startOrderWords } from '#scripts/order-words';
import { startLabelPictures } from '#scripts/picture-loading';
import { startProcess } from '#scripts/process';
import { startRadioGroups } from '#scripts/radio-groups';
import { startRest } from '#scripts/rest';
import { returnToPlace } from '#scripts/return';
import { startReveal } from '#scripts/reveal';
import { startStickerPiles } from '#scripts/sticker-pile';
import { startStudentWish } from '#scripts/student-wish';
import { startTheme } from '#scripts/theme';
import { startTooltip } from '#scripts/tooltips';
import { shop } from '#source/shop';
import { today } from '#source/today';
import { yearsBetween } from '#source/years-between';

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
    const age = yearsBetween(calendarDateFrom(shop.ownerBirthDate), today());
    ownerAge.textContent = String(age);
  }
  for (const start of [
    startStudentWish,
    startTooltip,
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
    startLabelGalleries,
    startLabelPhotoNames,
    startLabelStudents,
    startLabelTalk,
    startLetteredPictures,
    startCapybara,
    startDialogs,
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

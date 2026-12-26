import type { Page } from '#scripts/state';
import {
  findPart,
  findParts,
  pixelLength,
  prefersReducedMotion,
  restartAnimation,
} from '#scripts/elements';
import { holdPage, releaseSpaceOnScroll } from '#scripts/faq-hold';

const CLOSE_IN_MILLISECONDS = 220;
const EASE_OUT_SOFT = 'cubic-bezier(0.16, 1, 0.3, 1)';
const OPEN_IN_MILLISECONDS = 280;

export function startFaq(page: Page): void {
  const children = findPart('faq-children', HTMLElement);
  const items = findParts('faq-item', HTMLDetailsElement);
  releaseSpaceOnScroll(page);
  for (const item of items) {
    const summary = item.querySelector('summary');
    const answer = findPart('faq-answer', HTMLElement, item);
    if (summary == null || answer == null) {
      continue;
    }
    summary.addEventListener(
      'click',
      (event) => {
        event.preventDefault();
        const isOpening = !Object.hasOwn(item.dataset, 'expanded');
        const follow = holdPage(page, summary, items);
        const openItems = items.filter((other) => Object.hasOwn(other.dataset, 'expanded'));
        for (const other of isOpening ? openItems : []) {
          toggleItem(other, false);
        }
        toggleItem(item, isOpening);
        follow?.();
        if (isOpening && children != null) {
          restartAnimation(children, 'data-looking');
        }
      },
      { signal: page.signal },
    );
    item.toggleAttribute('data-expanded', item.open);
  }
}

function closedHeight(item: HTMLDetailsElement): number {
  const summary = item.querySelector('summary');
  const style = getComputedStyle(item);
  let height = summary?.offsetHeight ?? 0;
  for (const value of [
    style.paddingTop,
    style.paddingBottom,
    style.borderTopWidth,
    style.borderBottomWidth,
  ]) {
    height += pixelLength(value);
  }
  return height;
}

function toggleItem(item: HTMLDetailsElement, isOpening: boolean): void {
  const { dataset } = item;
  const { style } = item;
  const answer = findPart('faq-answer', HTMLElement, item);
  if (answer == null) {
    return;
  }
  const startHeight = item.offsetHeight;
  for (const animation of [item.getAnimations(), answer.getAnimations()].flat()) {
    animation.cancel();
  }
  item.toggleAttribute('data-expanded', isOpening);
  item.toggleAttribute('data-closing', !isOpening);
  if (isOpening) {
    item.toggleAttribute('open', true);
    restartAnimation(answer, 'data-speaking');
  }
  const finish = (): void => {
    style.overflow = '';
    delete dataset.closing;
    item.toggleAttribute('open', Object.hasOwn(dataset, 'expanded'));
  };
  if (prefersReducedMotion()) {
    finish();
    return;
  }
  const endHeight = isOpening ? item.offsetHeight : closedHeight(item);
  style.overflow = 'hidden';
  const resize = item.animate(
    { height: [`${String(startHeight)}px`, `${String(endHeight)}px`] },
    { duration: isOpening ? OPEN_IN_MILLISECONDS : CLOSE_IN_MILLISECONDS, easing: EASE_OUT_SOFT },
  );
  answer.animate(
    isOpening
      ? { opacity: [0, 1], transform: ['translateY(-0.375rem)', 'translateY(0)'] }
      : { opacity: [1, 0], transform: ['translateY(0)', 'translateY(-0.25rem)'] },
    isOpening
      ? { delay: 40, duration: CLOSE_IN_MILLISECONDS, easing: 'ease-out', fill: 'backwards' }
      : { duration: 140, easing: 'ease-in', fill: 'forwards' },
  );
  resize.addEventListener('finish', finish);
}

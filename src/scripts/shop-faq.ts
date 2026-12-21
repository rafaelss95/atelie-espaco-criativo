import type { Shop } from '#shop/shop-state.ts';
import { findPart, findParts, prefersReducedMotion } from '#shop/shop-elements.ts';

const ANSWER_ENTER_DELAY_IN_MILLISECONDS = 40;
const ANSWER_EXIT_IN_MILLISECONDS = 140;
const CLOSE_IN_MILLISECONDS = 220;
const EASE_OUT_SOFT = 'cubic-bezier(0.16, 1, 0.3, 1)';
const OPEN_IN_MILLISECONDS = 280;

export function startFaq(shop: Shop): void {
  const items = findParts('faq-item', HTMLDetailsElement);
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
        if (isOpening) {
          for (const other of items) {
            if (other !== item && Object.hasOwn(other.dataset, 'expanded')) {
              toggleItem(other, false);
            }
          }
        }
        toggleItem(item, isOpening);
      },
      { signal: shop.signal },
    );
    item.toggleAttribute('data-expanded', item.open);
  }
}

function closedHeight(item: HTMLDetailsElement): number {
  const summary = item.querySelector('summary');
  const style = getComputedStyle(item);
  return [
    summary?.offsetHeight ?? 0,
    style.paddingTop,
    style.paddingBottom,
    style.borderTopWidth,
    style.borderBottomWidth,
  ].reduce<number>((accumulator, value) => accumulator + Number(String(value)), 0);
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
      ? {
          delay: ANSWER_ENTER_DELAY_IN_MILLISECONDS,
          duration: CLOSE_IN_MILLISECONDS,
          easing: 'ease-out',
          fill: 'backwards',
        }
      : { duration: ANSWER_EXIT_IN_MILLISECONDS, easing: 'ease-in', fill: 'forwards' },
  );
  resize.addEventListener('finish', finish);
}

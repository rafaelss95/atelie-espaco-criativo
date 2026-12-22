import type { Shop } from '#shop/shop-state.ts';
import { findPart, prefersReducedMotion } from '#shop/shop-elements.ts';
import { copy } from '#source/copy.ts';

const HALF = 0.5;

export function startZoom(shop: Shop): void {
  const button = findPart('zoom-button', HTMLButtonElement);
  const frame = findPart('zoom-frame', HTMLElement);
  if (button == null || frame == null) {
    return;
  }
  button.addEventListener(
    'click',
    (event) => {
      toggleZoom(button, frame, event);
    },
    { signal: shop.signal },
  );
}

function toggleZoom(button: HTMLButtonElement, frame: HTMLElement, event: MouseEvent): void {
  const before = button.getBoundingClientRect();
  const isPointed = event.detail > 0;
  const left = isPointed ? (event.clientX - before.left) / before.width : HALF;
  const top = isPointed ? (event.clientY - before.top) / before.height : HALF;
  const isZoomed = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(isZoomed));
  const label = isZoomed ? copy.text.zoomOutLabel : copy.text.zoomInLabel;
  button.setAttribute('aria-label', label);
  Object.assign(button.dataset, { tooltip: label });
  findPart('zoom-hint', HTMLElement)?.replaceChildren(
    isZoomed ? copy.text.zoomOutHint : copy.text.zoomInHint,
  );
  const after = button.getBoundingClientRect();
  frame.scrollTo({
    behavior: 'instant',
    left: left * after.width - frame.clientWidth * HALF,
    top: top * after.height - frame.clientHeight * HALF,
  });
  if (prefersReducedMotion()) {
    return;
  }
  button.style.setProperty(
    'transform-origin',
    `${String(left * after.width)}px ${String(top * after.height)}px`,
  );
  button.animate(
    [{ transform: `scale(${String(before.width / after.width)})` }, { transform: 'scale(1)' }],
    { duration: 300, easing: 'ease-out' },
  );
}

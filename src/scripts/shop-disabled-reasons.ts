import { findPart, findParts } from '#shop/shop-elements.ts';

const HALF = 0.5;
const BUBBLE_SELECTOR = '[data-part="disabled-tooltip-bubble"]';
const HOST_SELECTOR = '[data-part="disabled-tooltip"]';
const VIEWPORT_MARGIN_IN_PIXELS = 12;
const hostByBubble = new WeakMap<HTMLElement, HTMLElement>();

export function clearMovedBubbles(): void {
  for (const bubble of document.documentElement.querySelectorAll(`:scope > ${BUBBLE_SELECTOR}`)) {
    bubble.remove();
  }
}

export function startDisabledReasons(signal: AbortSignal): void {
  const capturing = { capture: true, signal };
  document.addEventListener('pointerover', handlePointer, { signal });
  document.addEventListener('pointerout', handlePointer, { signal });
  document.addEventListener('pointerup', handlePointer, { signal });
  document.addEventListener('pointerdown', handlePointer, capturing);
  document.addEventListener(
    'focusin',
    (event) => {
      showBubble(disabledHost(event.target));
    },
    { signal },
  );
  document.addEventListener(
    'focusout',
    (event) => {
      leaveHost(event.target, event.relatedTarget);
    },
    { signal },
  );
  document.addEventListener('click', blockDisabledClick, capturing);
  globalThis.addEventListener('resize', placeShownBubbles, { signal });
  globalThis.addEventListener('scroll', placeShownBubbles, capturing);
}

export function syncControlReason(control: HTMLElement, reason: string | null): void {
  const host = control.closest<HTMLElement>(HOST_SELECTOR);
  const bubble = host == null ? null : bubbleOf(host);
  if (reason == null) {
    if (control instanceof HTMLAnchorElement) {
      control.removeAttribute('role');
    }
    control.removeAttribute('aria-describedby');
    control.removeAttribute('aria-disabled');
    delete bubble?.dataset.shown;
    return;
  }
  if (control instanceof HTMLAnchorElement) {
    control.setAttribute('role', 'link');
  }
  if (bubble != null) {
    bubble.textContent = reason;
    control.setAttribute('aria-describedby', bubble.id);
  }
  control.setAttribute('aria-disabled', 'true');
}

function blockDisabledClick(event: MouseEvent): void {
  const target = event.target;
  if (
    !(target instanceof Element) ||
    target.closest("button:disabled, [aria-disabled='true']") == null
  ) {
    return;
  }
  event.preventDefault();
  event.stopPropagation();
}

function bubbleOf(host: HTMLElement): HTMLElement | null {
  const { dataset } = host;
  const saved =
    dataset.reason == null
      ? null
      : document.querySelector<HTMLElement>(`#${CSS.escape(dataset.reason)}`);
  const bubble = saved ?? findPart('disabled-tooltip-bubble', HTMLElement, host);
  if (bubble == null) {
    return null;
  }
  dataset.reason = bubble.id;
  hostByBubble.set(bubble, host);
  return bubble;
}

function disabledHost(target: EventTarget | null): HTMLElement | null {
  const host = target instanceof Element ? target.closest<HTMLElement>(HOST_SELECTOR) : null;
  const isDisabled = host?.querySelector("button:disabled, [aria-disabled='true']") != null;
  return isDisabled ? host : null;
}

function handlePointer(event: PointerEvent): void {
  const isTouch = event.pointerType === 'touch';
  if (isTouch && event.type === 'pointerdown') {
    hideBubblesExcept(disabledHost(event.target));
    return;
  }
  if (event.type === (isTouch ? 'pointerup' : 'pointerover')) {
    showBubble(disabledHost(event.target));
    return;
  }
  if (!isTouch && event.type === 'pointerout') {
    leaveHost(event.target, event.relatedTarget);
  }
}

function hideBubblesExcept(host: HTMLElement | null): void {
  for (const bubble of findParts('disabled-tooltip-bubble', HTMLElement)) {
    if (host != null && hostByBubble.get(bubble) === host) {
      continue;
    }
    delete bubble.dataset.shown;
  }
}

function leaveHost(target: EventTarget | null, next: EventTarget | null): void {
  const host = disabledHost(target);
  if (host == null || (next instanceof Node && host.contains(next))) {
    return;
  }
  delete bubbleOf(host)?.dataset.shown;
}

function placeBubble(bubble: HTMLElement, host: HTMLElement): void {
  const { style } = bubble;
  const box = host.getBoundingClientRect();
  const left = Math.min(
    Math.max(box.left + box.width * HALF - bubble.offsetWidth * HALF, VIEWPORT_MARGIN_IN_PIXELS),
    Math.max(
      VIEWPORT_MARGIN_IN_PIXELS,
      innerWidth - bubble.offsetWidth - VIEWPORT_MARGIN_IN_PIXELS,
    ),
  );
  const below = box.bottom + VIEWPORT_MARGIN_IN_PIXELS;
  const fitsBelow = below <= innerHeight - VIEWPORT_MARGIN_IN_PIXELS - bubble.offsetHeight;
  const top = fitsBelow ? below : box.top - VIEWPORT_MARGIN_IN_PIXELS - bubble.offsetHeight;
  style.left = `${String(left)}px`;
  style.top = `${String(Math.max(top, VIEWPORT_MARGIN_IN_PIXELS))}px`;
}

function placeShownBubbles(): void {
  for (const bubble of document.querySelectorAll<HTMLElement>(`${BUBBLE_SELECTOR}[data-shown]`)) {
    const host = hostByBubble.get(bubble);
    if (host == null) {
      delete bubble.dataset.shown;
      continue;
    }
    placeBubble(bubble, host);
  }
}

function showBubble(host: HTMLElement | null): void {
  const bubble = host == null ? null : bubbleOf(host);
  if (host == null || bubble == null) {
    return;
  }
  hideBubblesExcept(host);
  if (bubble.parentElement !== document.documentElement) {
    document.documentElement.append(bubble);
  }
  bubble.toggleAttribute('data-shown', true);
  placeBubble(bubble, host);
}

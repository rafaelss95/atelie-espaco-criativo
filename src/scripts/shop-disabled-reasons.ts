import { findPart, findParts } from '#shop/shop-elements.ts';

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
  const options = { signal };
  document.addEventListener(
    'pointerover',
    (event) => {
      if (event.pointerType !== 'touch') {
        showBubble(disabledHost(event.target));
      }
    },
    options,
  );
  document.addEventListener(
    'pointerout',
    (event) => {
      if (event.pointerType !== 'touch') {
        leaveHost(event.target, event.relatedTarget);
      }
    },
    options,
  );
  document.addEventListener('focusin', (event) => showBubble(disabledHost(event.target)), options);
  document.addEventListener(
    'focusout',
    (event) => leaveHost(event.target, event.relatedTarget),
    options,
  );
  document.addEventListener(
    'pointerup',
    (event) => {
      if (event.pointerType === 'touch') {
        showBubble(disabledHost(event.target));
      }
    },
    options,
  );
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (event.pointerType === 'touch') {
        hideBubblesExcept(disabledHost(event.target));
      }
    },
    { capture: true, signal },
  );
  document.addEventListener('click', blockDisabledClick, { capture: true, signal });
  globalThis.addEventListener('resize', placeShownBubbles, options);
  globalThis.addEventListener('scroll', placeShownBubbles, { capture: true, signal });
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
    bubble?.removeAttribute('data-shown');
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
  const saved = host.dataset.reason == null ? null : document.getElementById(host.dataset.reason);
  const bubble = saved ?? findPart('disabled-tooltip-bubble', HTMLElement, host);
  if (bubble == null) {
    return null;
  }
  host.dataset.reason = bubble.id;
  hostByBubble.set(bubble, host);
  return bubble;
}

function disabledHost(target: EventTarget | null): HTMLElement | null {
  const host = target instanceof Element ? target.closest<HTMLElement>(HOST_SELECTOR) : null;
  const isDisabled = host?.querySelector("button:disabled, [aria-disabled='true']") != null;
  return isDisabled ? host : null;
}

function hideBubblesExcept(host: HTMLElement | null): void {
  for (const bubble of findParts('disabled-tooltip-bubble', HTMLElement)) {
    if (host == null || hostByBubble.get(bubble) !== host) {
      bubble.removeAttribute('data-shown');
    }
  }
}

function leaveHost(target: EventTarget | null, next: EventTarget | null): void {
  const host = disabledHost(target);
  if (host == null || (next instanceof Node && host.contains(next))) {
    return;
  }
  bubbleOf(host)?.removeAttribute('data-shown');
}

function placeBubble(bubble: HTMLElement, host: HTMLElement): void {
  const box = host.getBoundingClientRect();
  const left = Math.min(
    Math.max(box.left + box.width / 2 - bubble.offsetWidth / 2, VIEWPORT_MARGIN_IN_PIXELS),
    Math.max(
      VIEWPORT_MARGIN_IN_PIXELS,
      innerWidth - bubble.offsetWidth - VIEWPORT_MARGIN_IN_PIXELS,
    ),
  );
  const below = box.bottom + VIEWPORT_MARGIN_IN_PIXELS;
  const fitsBelow = below <= innerHeight - VIEWPORT_MARGIN_IN_PIXELS - bubble.offsetHeight;
  const top = fitsBelow ? below : box.top - VIEWPORT_MARGIN_IN_PIXELS - bubble.offsetHeight;
  bubble.style.left = `${String(left)}px`;
  bubble.style.top = `${String(Math.max(top, VIEWPORT_MARGIN_IN_PIXELS))}px`;
}

function placeShownBubbles(): void {
  for (const bubble of document.querySelectorAll<HTMLElement>(`${BUBBLE_SELECTOR}[data-shown]`)) {
    const host = hostByBubble.get(bubble);
    if (host == null) {
      bubble.removeAttribute('data-shown');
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

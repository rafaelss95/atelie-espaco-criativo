import type { Shop } from '#shop/shop-state.ts';
import { prefersReducedMotion, isHidden } from '#shop/shop-elements.ts';

const HALF = 0.5;
const fallbackTooltipSizeInPixels = { height: 28, width: 120 };
const TOOLTIP_CLEARANCE_IN_PIXELS = 16;
const TOOLTIP_GAP_IN_PIXELS = 10;
const TOOLTIP_HIDE_DELAY_IN_MILLISECONDS = 160;
const TOOLTIP_HOST_SELECTOR = '[data-tooltip]';
const hideTimers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
const showNumbers = new WeakMap<HTMLElement, number>();

enum TooltipPosition {
  BOTTOM = 'bottom',
  LEFT = 'left',
  RIGHT = 'right',
  TOP = 'top',
}

export function hidePageTooltip(shop: Shop): void {
  const { state } = shop;
  state.tooltipHost = null;
  hideTooltipElement(shop.elements.pageTooltip);
}

function hideTooltipElement(element: HTMLElement): void {
  const { dataset } = element;
  if (isHidden(element)) {
    return;
  }
  globalThis.clearTimeout(hideTimers.get(element));
  showNumbers.set(element, (showNumbers.get(element) ?? 0) + 1);
  delete dataset.in;
  if (prefersReducedMotion()) {
    element.toggleAttribute('hidden', true);
    return;
  }
  hideTimers.set(
    element,
    globalThis.setTimeout(() => {
      element.toggleAttribute('hidden', !Object.hasOwn(dataset, 'in'));
    }, TOOLTIP_HIDE_DELAY_IN_MILLISECONDS),
  );
}

function showTooltipElement(element: HTMLElement): void {
  const { dataset } = element;
  globalThis.clearTimeout(hideTimers.get(element));
  const showNumber = (showNumbers.get(element) ?? 0) + 1;
  showNumbers.set(element, showNumber);
  element.toggleAttribute('hidden', false);
  if (prefersReducedMotion()) {
    element.toggleAttribute('data-in', true);
    return;
  }
  delete dataset.in;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      element.toggleAttribute('data-in', showNumbers.get(element) === showNumber);
    });
  });
}

export function startPageTooltip(shop: Shop): void {
  const { signal } = shop;
  document.addEventListener(
    'pointerover',
    (event) => {
      enterHost(shop, event);
    },
    { signal },
  );
  document.addEventListener(
    'pointerout',
    (event) => {
      leaveHost(shop, event);
    },
    { signal },
  );
  document.addEventListener(
    'focusout',
    (event) => {
      if (tooltipHost(event.target) === shop.state.tooltipHost) {
        hidePageTooltip(shop);
      }
    },
    { signal },
  );
  document.addEventListener(
    'click',
    (event) => {
      const host = tooltipHost(event.target);
      if (host == null) {
        return;
      }
      host.toggleAttribute('data-tooltip-quiet', true);
      hidePageTooltip(shop);
    },
    { signal },
  );
  globalThis.addEventListener(
    'scroll',
    () => {
      placePageTooltip(shop);
    },
    { capture: true, passive: true, signal },
  );
}

function enterHost(shop: Shop, event: PointerEvent): void {
  const { state } = shop;
  const host = tooltipHost(event.target);
  if (host == null) {
    return;
  }
  delete host.dataset.tooltipQuiet;
  if (event.relatedTarget instanceof Node && host.contains(event.relatedTarget)) {
    return;
  }
  const text = host.dataset.tooltip ?? '';
  const { pageTooltip } = shop.elements;
  if (text.length === 0) {
    return;
  }
  if (state.tooltipHost === host) {
    globalThis.clearTimeout(hideTimers.get(pageTooltip));
    pageTooltip.hidden = false;
    pageTooltip.toggleAttribute('data-in', true);
    placePageTooltip(shop);
    return;
  }
  state.tooltipHost = host;
  layerOf(host).append(pageTooltip);
  pageTooltip.textContent = text;
  pageTooltip.hidden = false;
  placePageTooltip(shop);
  showTooltipElement(pageTooltip);
}

function layerOf(host: HTMLElement): HTMLElement {
  return host.closest('dialog') ?? document.body;
}

function leaveHost(shop: Shop, event: PointerEvent): void {
  const host = tooltipHost(event.target);
  if (host == null || host !== shop.state.tooltipHost) {
    return;
  }
  if (event.relatedTarget instanceof Node && host.contains(event.relatedTarget)) {
    return;
  }
  hidePageTooltip(shop);
}

function placePageTooltip(shop: Shop): void {
  const { pageTooltip } = shop.elements;
  const host = shop.state.tooltipHost;
  if (host == null || isHidden(pageTooltip)) {
    return;
  }
  const box = host.getBoundingClientRect();
  if (box.width < 1) {
    pageTooltip.hidden = true;
    return;
  }
  const size = {
    height: pageTooltip.offsetHeight || fallbackTooltipSizeInPixels.height,
    width: pageTooltip.offsetWidth || fallbackTooltipSizeInPixels.width,
  };
  const position = tooltipPosition(box, size);
  const point = tooltipPoint(box, size, position);
  pageTooltip.dataset.position = position;
  pageTooltip.style.left = `${String(point.left)}px`;
  pageTooltip.style.top = `${String(point.top)}px`;
}

function tooltipHost(target: EventTarget | null): HTMLElement | null {
  return target instanceof Element ? target.closest<HTMLElement>(TOOLTIP_HOST_SELECTOR) : null;
}

function tooltipPoint(box: DOMRect, size: TooltipSize, position: TooltipPosition): TooltipPoint {
  const middle = box.top + box.height * HALF;
  switch (position) {
    case TooltipPosition.BOTTOM:
      return { left: centeredLeft(box, size), top: box.bottom + TOOLTIP_GAP_IN_PIXELS };
    case TooltipPosition.LEFT:
      return { left: box.left - TOOLTIP_GAP_IN_PIXELS, top: middle };
    case TooltipPosition.RIGHT:
      return { left: box.right + TOOLTIP_GAP_IN_PIXELS, top: middle };
    case TooltipPosition.TOP:
      return { left: centeredLeft(box, size), top: box.top - TOOLTIP_GAP_IN_PIXELS };
  }
}

function centeredLeft(box: DOMRect, size: TooltipSize): number {
  const half = size.width * HALF;
  return Math.min(
    Math.max(box.left + box.width * HALF, half + TOOLTIP_CLEARANCE_IN_PIXELS),
    innerWidth - half - TOOLTIP_CLEARANCE_IN_PIXELS,
  );
}

function tooltipPosition(box: DOMRect, size: TooltipSize): TooltipPosition {
  const fitsLeft = box.left >= size.width + TOOLTIP_CLEARANCE_IN_PIXELS;
  if (fitsLeft && box.right + size.width * HALF > innerWidth) {
    return TooltipPosition.LEFT;
  }
  const neededHeight = size.height + TOOLTIP_CLEARANCE_IN_PIXELS;
  if (box.top >= neededHeight) {
    return TooltipPosition.TOP;
  } else if (innerHeight - box.bottom >= neededHeight) {
    return TooltipPosition.BOTTOM;
  }
  if (fitsLeft) {
    return TooltipPosition.LEFT;
  }
  return innerWidth - box.right >= size.width + TOOLTIP_CLEARANCE_IN_PIXELS
    ? TooltipPosition.RIGHT
    : TooltipPosition.BOTTOM;
}

type TooltipPoint = { left: number; top: number };

type TooltipSize = { height: number; width: number };

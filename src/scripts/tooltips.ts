import type { Page } from '#scripts/state';
import { findPart, prefersReducedMotion } from '#scripts/elements';

const HALF = 0.5;
const TOOLTIP_CLEARANCE_IN_PIXELS = 16;
const TOOLTIP_GAP_IN_PIXELS = 10;
const TOOLTIP_HIDE_DELAY_IN_MILLISECONDS = 160;
const TOOLTIP_HOST_SELECTOR = '[data-tooltip]';

enum TooltipPosition {
  BOTTOM = 'bottom',
  LEFT = 'left',
  RIGHT = 'right',
  TOP = 'top',
}

class PageTooltip {
  private readonly element: HTMLElement;
  private hideTimer?: ReturnType<typeof setTimeout>;
  private host: HTMLElement | null = null;

  public constructor(element: HTMLElement) {
    this.element = element;
  }

  public blur({ target }: FocusEvent): void {
    if (tooltipHost(target) === this.host) {
      this.hide();
    }
  }

  public enter({ relatedTarget, target }: PointerEvent): void {
    const host = tooltipHost(target);
    if (host != null && host !== tooltipHost(relatedTarget)) {
      this.show(host);
    }
  }

  public leave({ relatedTarget, target }: PointerEvent): void {
    const host = tooltipHost(target);
    if (host != null && host === this.host && host !== tooltipHost(relatedTarget)) {
      this.hide();
    }
  }

  public place(): void {
    const { element, host } = this;
    if (host == null || element.hidden !== false) {
      return;
    }
    const box = host.getBoundingClientRect();
    if (box.width < 1) {
      element.hidden = true;
      return;
    }
    const size = { height: element.offsetHeight, width: element.offsetWidth };
    const position = tooltipPosition(box, size);
    const point = tooltipPoint(box, size, position);
    element.dataset.position = position;
    element.style.left = `${String(point.left)}px`;
    element.style.top = `${String(point.top)}px`;
  }

  public press({ target }: MouseEvent): void {
    if (tooltipHost(target) != null) {
      this.hide();
    }
  }

  private hide(): void {
    const { element } = this;
    this.host = null;
    globalThis.clearTimeout(this.hideTimer);
    element.toggleAttribute('data-in', false);
    if (prefersReducedMotion()) {
      element.hidden = true;
      return;
    }
    this.hideTimer = globalThis.setTimeout(() => {
      element.hidden = true;
    }, TOOLTIP_HIDE_DELAY_IN_MILLISECONDS);
  }

  private show(host: HTMLElement): void {
    const { element } = this;
    globalThis.clearTimeout(this.hideTimer);
    this.host = host;
    layerOf(host).append(element);
    element.textContent = host.dataset.tooltip ?? '';
    element.hidden = false;
    this.place();
    element.toggleAttribute('data-in', prefersReducedMotion());
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        element.toggleAttribute('data-in', this.host === host);
      });
    });
  }
}

export function startPageTooltip({ signal }: Page): void {
  const element = findPart('page-tooltip', HTMLElement);
  if (element == null) {
    return;
  }
  const tooltip = new PageTooltip(element);
  document.addEventListener('click', tooltip.press.bind(tooltip), { signal });
  document.addEventListener('focusout', tooltip.blur.bind(tooltip), { signal });
  document.addEventListener('pointerout', tooltip.leave.bind(tooltip), { signal });
  document.addEventListener('pointerover', tooltip.enter.bind(tooltip), { signal });
  globalThis.addEventListener('scroll', tooltip.place.bind(tooltip), {
    capture: true,
    passive: true,
    signal,
  });
}

function layerOf(host: HTMLElement): HTMLElement {
  return host.closest('dialog') ?? document.body;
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

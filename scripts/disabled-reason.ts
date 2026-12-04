const TOOLTIP_ANCHOR_CENTER_FRACTION = 0.5;
const TOOLTIP_VIEWPORT_MARGIN_IN_PIXELS = 12;
const hostByBubble = new WeakMap<HTMLElement, HTMLElement>();
let reasonSerial = 0;

export function clearMovedTooltips(): void {
  document.documentElement.querySelectorAll(":scope > .disabled-tooltip-bubble").forEach((node) => {
    node.remove();
  });
}

export function startDisabledTooltips(): void {
  document.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch") {
      return;
    }
    const host = hostFrom(event.target);
    if (host == null) {
      return;
    }
    showBubble(host);
  });
  document.addEventListener("pointerout", (event) => {
    if (event.pointerType === "touch") {
      return;
    }
    const host = hostFrom(event.target);
    if (host == null) {
      return;
    }
    const next = event.relatedTarget;
    if (next instanceof Node && host.contains(next)) {
      return;
    }
    hideBubble(host);
  });
  document.addEventListener("focusin", (event) => {
    const host = hostFrom(event.target);
    if (host == null) {
      return;
    }
    showBubble(host);
  });
  document.addEventListener("focusout", (event) => {
    const host = hostFrom(event.target);
    if (host == null) {
      return;
    }
    const next = event.relatedTarget;
    if (next instanceof Node && host.contains(next)) {
      return;
    }
    hideBubble(host);
  });
  document.addEventListener("pointerup", (event) => {
    if (event.pointerType !== "touch") {
      return;
    }
    const host = hostFrom(event.target);
    if (host == null) {
      return;
    }
    showBubble(host);
  });
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (event.pointerType !== "touch") {
        return;
      }
      hideBubblesExcept(hostFrom(event.target));
    },
    true,
  );
  document.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      if (
        target.closest("button:disabled, [aria-disabled='true']") == null &&
        !(target instanceof HTMLButtonElement && target.disabled)
      ) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
    },
    true,
  );
  window.addEventListener("resize", repositionShownBubbles);
  window.addEventListener("scroll", repositionShownBubbles, true);
}

export function setControlDisabled(
  control: Element | null,
  isEnabled: boolean,
  reason: string,
): void {
  if (control == null) {
    return;
  }
  const host = ensureHost(control);
  const bubble = ensureBubble(host, control);
  host.dataset.reason = bubble.id;
  hostByBubble.set(bubble, host);
  if (control instanceof HTMLButtonElement) {
    control.disabled = !isEnabled;
  }
  if (control instanceof HTMLAnchorElement && isEnabled) {
    control.removeAttribute("role");
  } else if (control instanceof HTMLAnchorElement) {
    control.setAttribute("role", "link");
  }
  if (isEnabled) {
    control.removeAttribute("aria-describedby");
    control.removeAttribute("aria-disabled");
    bubble.removeAttribute("data-shown");
    return;
  }
  bubble.textContent = reason;
  control.setAttribute("aria-describedby", bubble.id);
  if (control instanceof HTMLAnchorElement) {
    control.setAttribute("aria-disabled", "true");
  }
}

/** @deprecated Use setControlDisabled */
export const syncDisabledReason = setControlDisabled;

function bubbleFor(host: HTMLElement): HTMLElement | null {
  const reasonId = host.dataset.reason;
  if (reasonId == null || reasonId.length === 0) {
    return null;
  }
  const bubble = document.querySelector(`#${CSS.escape(reasonId)}`);
  if (bubble instanceof HTMLElement) {
    return bubble;
  }
  return null;
}

function ensureBubble(host: HTMLElement, control: Element): HTMLElement {
  const describedBy = control.getAttribute("aria-describedby");
  const described =
    describedBy == null ? null : document.querySelector(`#${CSS.escape(describedBy)}`);
  if (described instanceof HTMLElement) {
    return described;
  }
  const saved = bubbleFor(host);
  if (saved != null) {
    return saved;
  }
  const found = host.querySelector(".disabled-tooltip-bubble");
  if (found instanceof HTMLElement) {
    return found;
  }
  const bubble = document.createElement("span");
  bubble.className = "disabled-tooltip-bubble";
  bubble.id = control.id.length > 0 ? `${control.id}-reason` : nextReasonId();
  bubble.setAttribute("role", "tooltip");
  host.append(bubble);
  return bubble;
}

function ensureHost(control: Element): HTMLElement {
  const parent = control.parentElement;
  if (parent != null && parent.classList.contains("disabled-tooltip")) {
    return parent;
  }
  const host = document.createElement("span");
  host.className = "disabled-tooltip";
  control.before(host);
  host.append(control);
  return host;
}

function hideBubble(host: HTMLElement): void {
  const bubble = bubbleFor(host);
  if (bubble == null) {
    return;
  }
  bubble.removeAttribute("data-shown");
}

function hideBubblesExcept(host: HTMLElement | null): void {
  document.querySelectorAll(".disabled-tooltip-bubble[data-shown]").forEach((node) => {
    if (!(node instanceof HTMLElement)) {
      return;
    }
    if (host != null && hostByBubble.get(node) === host) {
      return;
    }
    node.removeAttribute("data-shown");
  });
}

function hostFrom(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) {
    return null;
  }
  const host = target.closest(".disabled-tooltip");
  if (!(host instanceof HTMLElement)) {
    return null;
  }
  if (host.querySelector("button:disabled, [aria-disabled='true']") == null) {
    return null;
  }
  return host;
}

function nextReasonId(): string {
  reasonSerial += 1;
  return `disabled-reason-${String(reasonSerial)}`;
}

function placeBubble(bubble: HTMLElement, host: HTMLElement): void {
  const hostRect = host.getBoundingClientRect();
  const bubbleHeight = bubble.offsetHeight;
  const bubbleWidth = bubble.offsetWidth;
  const margin = TOOLTIP_VIEWPORT_MARGIN_IN_PIXELS;
  const viewportHeight = window.innerHeight;
  const viewportWidth = window.innerWidth;
  let left =
    hostRect.left +
    hostRect.width * TOOLTIP_ANCHOR_CENTER_FRACTION -
    bubbleWidth * TOOLTIP_ANCHOR_CENTER_FRACTION;
  const maximumLeft = viewportWidth - bubbleWidth - margin;
  if (left < margin) {
    left = margin;
  } else if (left > maximumLeft) {
    left = Math.max(margin, maximumLeft);
  }
  let top = hostRect.bottom + margin;
  const lowestTop = viewportHeight - margin - bubbleHeight;
  if (top > lowestTop) {
    top = hostRect.top - margin - bubbleHeight;
  }
  if (top < margin) {
    top = margin;
  }
  bubble.style.left = `${String(left)}px`;
  bubble.style.top = `${String(top)}px`;
}

function repositionShownBubbles(): void {
  document.querySelectorAll(".disabled-tooltip-bubble[data-shown]").forEach((node) => {
    if (!(node instanceof HTMLElement)) {
      return;
    }
    const host = hostByBubble.get(node);
    if (host == null) {
      node.removeAttribute("data-shown");
      return;
    }
    placeBubble(node, host);
  });
}

function showBubble(host: HTMLElement): void {
  const bubble = bubbleFor(host);
  if (bubble == null) {
    return;
  }
  hideBubblesExcept(host);
  if (bubble.parentElement !== document.documentElement) {
    document.documentElement.append(bubble);
  }
  hostByBubble.set(bubble, host);
  bubble.setAttribute("data-shown", "");
  placeBubble(bubble, host);
}

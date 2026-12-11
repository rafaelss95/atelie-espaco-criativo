import {
  BACK_TO_TOP_THRESHOLD_IN_PIXELS,
  CENTER_DIVISOR,
  DATE_PART_DIGIT_COUNT,
  EVENT_DATE_DIGIT_COUNT,
  FLOAT_CHROME_FALLBACK_IN_PIXELS,
  FOOTER_REVEAL_DISTANCE_IN_PIXELS,
  FOOTER_SCROLL_GAP_IN_PIXELS,
  MONTH_SLICE_END,
  PAGE_TIP_GAP_IN_PIXELS,
  SCROLL_END_SNAP_TOLERANCE_IN_PIXELS,
  SCROLL_END_TAIL_GAP_IN_PIXELS,
  TIP_CLEARANCE_IN_PIXELS,
  TIP_FALLBACK_HEIGHT_IN_PIXELS,
  TIP_FALLBACK_WIDTH_IN_PIXELS,
} from "#shop/shop-constants.ts";
import { syncProductPreviewColorVariables } from "#source/product-preview-colors.ts";

type NavigationState = {
  isHeaderNavigationScrolling: boolean;
};

type PageTipState = {
  host: Element | null;
};

type ShopFloatDependencies = {
  emptyOrderText: string;
  hidePageTip: () => void;
  hideTipElement: (element: HTMLElement) => void;
  navigationState: NavigationState;
  pageTip: HTMLElement;
  pageTipState: PageTipState;
  prefersReduce: () => boolean;
  scheduleProductArt: () => void;
  showTipElement: (element: HTMLElement) => void;
  syncCartEdgeVisibility: () => void;
  whatsappNumber: string;
};

export function initializeShopFloats(dependencies: ShopFloatDependencies) {
  const {
    emptyOrderText,
    hidePageTip,
    hideTipElement,
    navigationState,
    pageTip,
    pageTipState,
    prefersReduce,
    scheduleProductArt,
    showTipElement,
    syncCartEdgeVisibility,
    whatsappNumber,
  } = dependencies;
  const siteMain = document.querySelector("main");
  const siteFooter = document.querySelector(".footer");
  if (siteMain && siteFooter && siteMain.contains(siteFooter)) {
    siteMain.after(siteFooter);
  }
  const toTop = document.querySelector("[data-part='to-top']");
  let isFooterShown = false;
  function lengthInRemFromPixels(pixels: number): string {
    const parsed = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const rootFont = Number.isFinite(parsed) && parsed > 0 ? parsed : SCROLL_END_TAIL_GAP_IN_PIXELS;
    return `${pixels / rootFont}rem`;
  }
  function syncFloatChromeHeight() {
    const nodes = [
      ...document.querySelectorAll(".float-navigation"),
      ...document.querySelectorAll(".whatsapp-float"),
      ...document.querySelectorAll("[data-part='to-top']"),
      ...document.querySelectorAll(".float-catalog-call-to-action"),
    ];
    let floatChrome = 0;
    for (const node of nodes) {
      const style = getComputedStyle(node);
      if (
        node.hidden ||
        style.display === "none" ||
        style.visibility === "hidden" ||
        node.getAttribute("aria-hidden") === "true"
      ) {
        continue;
      }
      const rect = node.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        floatChrome = Math.max(floatChrome, rect.height);
      }
    }
    const tail = (floatChrome || FLOAT_CHROME_FALLBACK_IN_PIXELS) + SCROLL_END_TAIL_GAP_IN_PIXELS;
    document.documentElement.style.setProperty(
      "--float-chrome-height",
      lengthInRemFromPixels(tail),
    );
  }
  function placeFloats() {
    const header = document.querySelector(".header");
    const footer = document.querySelector(".footer");
    const main = document.querySelector("main");
    const headerH = header ? header.offsetHeight : 0;
    document.documentElement.style.setProperty("--header-height", `${headerH}px`);
    if (!footer || !main) {
      document.documentElement.style.setProperty("--float-lift", "0rem");
      syncFloatChromeHeight();
      syncCartEdgeVisibility();
      return;
    }
    const footerH = footer.offsetHeight;
    document.documentElement.style.setProperty(
      "--scroll-tail-adjust",
      lengthInRemFromPixels(footerH + FOOTER_SCROLL_GAP_IN_PIXELS),
    );
    main.style.bottom = "";
    syncFloatChromeHeight();
    let maxScroll = Math.max(0, main.scrollHeight - main.clientHeight);
    let distance = maxScroll - main.scrollTop;
    if (maxScroll <= FOOTER_REVEAL_DISTANCE_IN_PIXELS) {
      isFooterShown = true;
    } else if (!isFooterShown && distance <= FOOTER_REVEAL_DISTANCE_IN_PIXELS) {
      isFooterShown = true;
    } else if (isFooterShown && distance > footerH) {
      isFooterShown = false;
    }
    footer.toggleAttribute("data-in", isFooterShown);
    footer.style.transform = "";
    const lift = isFooterShown ? footerH : 0;
    document.documentElement.style.setProperty("--float-lift", lengthInRemFromPixels(lift));
    maxScroll = Math.max(0, main.scrollHeight - main.clientHeight);
    distance = maxScroll - main.scrollTop;
    if (
      distance <= FOOTER_REVEAL_DISTANCE_IN_PIXELS &&
      !navigationState.isHeaderNavigationScrolling
    ) {
      if (main.scrollTop < maxScroll) {
        main.scrollTop = maxScroll;
      }
      isFooterShown = true;
      footer.toggleAttribute("data-in", true);
      document.documentElement.style.setProperty("--float-lift", lengthInRemFromPixels(footerH));
    }
    main.toggleAttribute(
      "data-scroll-end",
      main.scrollTop >= maxScroll - SCROLL_END_SNAP_TOLERANCE_IN_PIXELS,
    );
    syncCartEdgeVisibility();
  }
  function syncToTop() {
    const scroller = document.querySelector("main");
    if (toTop) {
      toTop.hidden = !scroller || scroller.scrollTop <= BACK_TO_TOP_THRESHOLD_IN_PIXELS;
    }
    placeFloats();
  }
  document.querySelector("main")?.addEventListener("scroll", syncToTop, { passive: true });
  document.querySelector("main")?.addEventListener(
    "scrollend",
    () => {
      navigationState.isHeaderNavigationScrolling = false;
    },
    { passive: true },
  );
  window.addEventListener("resize", placeFloats);
  toTop?.addEventListener("click", (event) => {
    event.preventDefault();
    const scroller = document.querySelector("main");
    if (scroller) {
      scroller.scrollTop = 0;
    }
  });
  syncToTop();
  document.querySelectorAll("[data-order='whatsapp']").forEach((link) => {
    if (!link.getAttribute("href") || link.getAttribute("href") === "#") {
      link.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(emptyOrderText)}`;
    }
  });
  document.addEventListener("input", (event) => {
    const input = event.target.closest?.("[name=event-date]");
    if (!input) {
      return;
    }
    const digits = input.value.replace(/\D/g, "").slice(0, EVENT_DATE_DIGIT_COUNT);
    const parts = [
      digits.slice(0, DATE_PART_DIGIT_COUNT),
      digits.slice(DATE_PART_DIGIT_COUNT, MONTH_SLICE_END),
      digits.slice(MONTH_SLICE_END, EVENT_DATE_DIGIT_COUNT),
    ].filter((part) => part);
    input.value = parts.join("/");
  });
  document.querySelectorAll("[data-carousel]").forEach((root) => {
    root.setAttribute("data-stack", "");
    const track = root.querySelector(".carousel-track");
    if (!track || track.dataset.looped === "1") {
      return;
    }
    const set = document.createElement("div");
    set.className = "carousel-set";
    while (track.firstChild) {
      set.appendChild(track.firstChild);
    }
    const loopedSet = set.cloneNode(true);
    loopedSet.setAttribute("aria-hidden", "true");
    track.append(set, loopedSet);
    track.dataset.looped = "1";
  });
  function chooseSheetSwatch(row, swatch, input) {
    if (!input) {
      return;
    }
    input.value = swatch.dataset.color || "";
    input.dataset.touched = "1";
    for (const other of row.querySelectorAll(".color-dot")) {
      const on = other === swatch;
      other.toggleAttribute("data-active", on);
      other.setAttribute("aria-pressed", String(on));
    }
    const picked = swatch.dataset.color || input.value;
    row.style.setProperty("--picked", picked);
    const custom = row.querySelector('input[type="color"]');
    const hexLabel = row.querySelector(".color-hex");
    if (custom) {
      custom.value = picked;
    }
    if (hexLabel) {
      hexLabel.textContent = picked.toUpperCase();
    }
    const form = row.closest("form");
    if (form) {
      syncProductPreviewColorVariables(form);
    }
    if (typeof scheduleProductArt === "function") {
      scheduleProductArt();
    }
  }
  document.querySelectorAll("[data-sheet-background]").forEach((row) => {
    const form = row.closest("form");
    const input = form?.querySelector("[name=person-background]");
    row.querySelectorAll(".color-dot").forEach((swatch) => {
      swatch.addEventListener("click", () => {
        chooseSheetSwatch(row, swatch, input);
      });
    });
  });
  function placePageTip() {
    if (!pageTipState.host || pageTip.hidden) {
      return;
    }
    const rect = pageTipState.host.getBoundingClientRect();
    if (rect.width < 1) {
      pageTip.hidden = true;
      return;
    }
    const tipHeight = pageTip.offsetHeight || TIP_FALLBACK_HEIGHT_IN_PIXELS;
    const tipWidth = pageTip.offsetWidth || TIP_FALLBACK_WIDTH_IN_PIXELS;
    const clearance = TIP_CLEARANCE_IN_PIXELS;
    const canFitAbove = rect.top >= tipHeight + clearance;
    const canFitBelow = window.innerHeight - rect.bottom >= tipHeight + clearance;
    const canFitRight = window.innerWidth - rect.right >= tipWidth + clearance;
    const canFitLeft = rect.left >= tipWidth + clearance;
    const prefersLeft = rect.right + tipWidth / CENTER_DIVISOR > window.innerWidth;
    let tipPositionName = "bottom";
    switch (true) {
      case canFitLeft && prefersLeft: {
        tipPositionName = "left";
        break;
      }
      case canFitAbove: {
        tipPositionName = "";
        break;
      }
      case canFitBelow: {
        tipPositionName = "bottom";
        break;
      }
      case canFitLeft: {
        tipPositionName = "left";
        break;
      }
      case canFitRight: {
        tipPositionName = "right";
        break;
      }
    }
    pageTip.dataset.position = tipPositionName;
    switch (tipPositionName) {
      case "right": {
        pageTip.style.left = `${rect.right + PAGE_TIP_GAP_IN_PIXELS}px`;
        pageTip.style.top = `${rect.top + rect.height / CENTER_DIVISOR}px`;
        break;
      }
      case "left": {
        pageTip.style.left = `${rect.left - PAGE_TIP_GAP_IN_PIXELS}px`;
        pageTip.style.top = `${rect.top + rect.height / CENTER_DIVISOR}px`;
        break;
      }
      case "": {
        pageTip.style.left = `${Math.min(
          Math.max(rect.left + rect.width / CENTER_DIVISOR, tipWidth / CENTER_DIVISOR + clearance),
          window.innerWidth - tipWidth / CENTER_DIVISOR - clearance,
        )}px`;
        pageTip.style.top = `${rect.top - PAGE_TIP_GAP_IN_PIXELS}px`;
        break;
      }
      case "bottom": {
        pageTip.style.left = `${Math.min(
          Math.max(rect.left + rect.width / CENTER_DIVISOR, tipWidth / CENTER_DIVISOR + clearance),
          window.innerWidth - tipWidth / CENTER_DIVISOR - clearance,
        )}px`;
        pageTip.style.top = `${rect.bottom + PAGE_TIP_GAP_IN_PIXELS}px`;
        break;
      }
    }
  }
  function showPageTip(host) {
    const text = host.getAttribute("data-tip");
    if (!text) {
      return;
    }
    if (pageTipState.host === host) {
      window.clearTimeout(pageTip._tipTimer);
      if (pageTip.hidden) {
        pageTip.hidden = false;
      }
      pageTip.setAttribute("data-in", "");
      placePageTip();
      return;
    }
    pageTipState.host = host;
    pageTip.textContent = text;
    pageTip.hidden = false;
    placePageTip();
    showTipElement(pageTip);
  }
  document.addEventListener("pointerover", (event) => {
    const host = event.target.closest?.("[data-tip]");
    if (!host || host.closest(".item-actions")) {
      return;
    }
    host.removeAttribute("data-tip-dismissed");
    if (event.relatedTarget && host.contains(event.relatedTarget)) {
      return;
    }
    showPageTip(host);
  });
  document.addEventListener("pointerout", (event) => {
    const host = event.target.closest?.("[data-tip]");
    if (!host || host !== pageTipState.host) {
      return;
    }
    if (event.relatedTarget && host.contains(event.relatedTarget)) {
      return;
    }
    pageTipState.host = null;
    hideTipElement(pageTip);
  });
  document.addEventListener("focusout", (event) => {
    const host = event.target.closest?.("[data-tip]");
    if (!host || host !== pageTipState.host) {
      return;
    }
    pageTipState.host = null;
    hideTipElement(pageTip);
  });
  document.addEventListener("click", (event) => {
    const host = event.target.closest?.("[data-tip]");
    if (!host) {
      return;
    }
    host.setAttribute("data-tip-dismissed", "");
    hidePageTip();
  });
  window.addEventListener("scroll", placePageTip, {
    capture: true,
    passive: true,
  });
  document.querySelectorAll("[data-sheet-background]").forEach((row) => {
    row.setAttribute("data-picker", "");
    const input = row.querySelector('input[type="color"]');
    const hexLabel = row.querySelector(".color-hex");
    if (!input) {
      return;
    }
    const hidden =
      row.parentElement?.querySelector("[name=person-background]") ||
      row.closest("form")?.querySelector("[name=person-background]");
    input?.addEventListener("input", () => {
      const color = input.value;
      row.style.setProperty("--picked", color);
      if (hexLabel) {
        hexLabel.textContent = color.toUpperCase();
      }
      if (!hidden) {
        return;
      }
      hidden.value = color;
      hidden.dataset.touched = "1";
      row.querySelectorAll(".color-dot").forEach((swatch) => {
        swatch.removeAttribute("data-active");
        swatch.setAttribute("aria-pressed", "false");
      });
      if (typeof scheduleProductArt === "function") {
        scheduleProductArt();
      }
    });
  });
  document.querySelectorAll("video").forEach((video) => {
    if (!(video instanceof HTMLVideoElement) || prefersReduce()) {
      return;
    }
    const playback = video.play();
    void playback.catch(() => null);
  });
}

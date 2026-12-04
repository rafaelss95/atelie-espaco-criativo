const { test, expect } = require("@playwright/test");
const PHONE_WIDTH_IN_PIXELS = 390;
const PHONE_HEIGHT_IN_PIXELS = 844;
const NARROW_WIDTH_IN_PIXELS = 320;
const DESKTOP_WIDTH_IN_PIXELS = 1280;
const DESKTOP_NARROW_WIDTH_IN_PIXELS = 1024;
const DESKTOP_HEIGHT_IN_PIXELS = 800;
const FOOTER_BOTTOM_VIEWPORT_TOLERANCE_IN_PIXELS = 2;
const CONTRAST_RATIO_MINIMUM = 4.5;
const RGB_CHANNEL_COUNT = 3;
const RGB_CHANNEL_MAX = 255;
const SCROLL_SETTLE_MS = 200;
const FOOTER_VIEWPORT_WIDTH_TOLERANCE_IN_PIXELS = 2;
const FOOTER_VIEWPORT_EDGE_TOLERANCE_IN_PIXELS = 2;
const HEADER_CLEARANCE_TOLERANCE_IN_PIXELS = 2;
const TIP_HOST_HOVER_SETTLE_MS = 300;
const CART_EDGE_CENTER_TOLERANCE_IN_PIXELS = 16;
const VISIBLE_BOX_MINIMUM_IN_PIXELS = 2;
const HEADER_CONTROL_ORDER_TOLERANCE_IN_PIXELS = 4;
const HANDLE_NAME_GAP_MAX_IN_PIXELS = 16;
const SCROLL_END_CLEARANCE_IN_PIXELS = 4;
const SCROLL_END_FLOAT_GAP_MAX_IN_PIXELS = 128;
const SCROLL_END_FLOAT_GAP_MIN_IN_PIXELS = 1;
const BRAND_BADGE_RIBBON_TOP_OFFSET_IN_REM = 0.4375;
const BRAND_BADGE_RIBBON_HEIGHT_IN_REM = 0.875;
const BRAND_BADGE_RIBBON_PROBE_INSET_IN_PIXELS = 1;
const ROOT_FONT_SIZE_FALLBACK_IN_PIXELS = 16;
const OVERFLOW_CLIP_TOLERANCE_IN_PIXELS = 1;
const FOOTER_BRAND_NAME_LINE_HEIGHT_IN_PIXELS = 16.5;
const FOOTER_BRAND_NAME_LINE_HEIGHT_TOLERANCE_IN_PIXELS = 1;
const FOOTER_HEIGHT_TOLERANCE_IN_PIXELS = 1;
const NARROW_VIEWPORT_BASELINE_FOOTER_HEIGHT_IN_PIXELS = 122.89;
const PHONE_VIEWPORT_BASELINE_FOOTER_HEIGHT_IN_PIXELS = 109.09;
const DESKTOP_VIEWPORT_BASELINE_FOOTER_HEIGHT_IN_PIXELS = 89.5;
const WCAG_CONTRAST_BIAS = 0.05;
const WCAG_GAMMA_BASE = 1.055;
const WCAG_GAMMA_BIAS = 0.055;
const WCAG_GAMMA_EXPONENT = 2.4;
const WCAG_LINEAR_DIVISOR = 12.92;
const WCAG_LINEAR_THRESHOLD = 0.03928;
const WCAG_LUMINANCE_BLUE = 0.0722;
const WCAG_LUMINANCE_GREEN = 0.7152;
const WCAG_LUMINANCE_RED = 0.2126;
const FOOTER_VISIBLE_RATIO = 0.45;
const SHORTCUT_BAND_MIN_TOP_RATIO = 0.55;
const DESKTOP_PROBE_WHEEL_IN_PIXELS = 400;
const FILTER_COLUMN_COUNT = 2;
const TEXT_WIDTH_TOLERANCE_IN_PIXELS = 1;
const HANDLE_SAME_LINE_TOLERANCE_IN_PIXELS = 6;
const HANDLE_RIGHT_OF_NAME_TOLERANCE_IN_PIXELS = 2;
const HANDLE_GAP_NEGATIVE_TOLERANCE_IN_PIXELS = -2;
const VIEWPORT_EDGE_SLACK_IN_PIXELS = 1;
const SINGLE_LINE_RECT_COUNT = 1;
const CENTER_DIVISOR = 2;
const FILTER_ICON_ALIGN_TOLERANCE_IN_PIXELS = 1;
const FLOAT_VISIBLE_MIN_IN_PIXELS = 1;
const HANDLE_PLACEHOLDER_SUFFIX = "__";
const MIN_FILTER_ICON_COUNT = 2;
const MIN_PRODUCT_SPEC_ITEMS = 1;
const TO_TOP_MIN_RIGHT_RATIO = 0.7;
const WHATSAPP_LEFT_MAX_VIEWPORT_RATIO = 0.35;
function parseRgbTriplet(value) {
  const parts = value.match(/\d+/g)?.map(Number);
  if (!parts || parts.length < RGB_CHANNEL_COUNT) {
    return null;
  }
  return { b: parts[2], g: parts[1], r: parts[0] };
}

function luminance(channel) {
  const normalized = channel / RGB_CHANNEL_MAX;
  return normalized <= WCAG_LINEAR_THRESHOLD
    ? normalized / WCAG_LINEAR_DIVISOR
    : ((normalized + WCAG_GAMMA_BIAS) / WCAG_GAMMA_BASE) ** WCAG_GAMMA_EXPONENT;
}

function contrastRatio(foreground, background) {
  const first = parseRgbTriplet(foreground);
  const second = parseRgbTriplet(background);
  if (!first || !second) {
    return 0;
  }
  const firstLuminance =
    WCAG_LUMINANCE_RED * luminance(first.r) +
    WCAG_LUMINANCE_GREEN * luminance(first.g) +
    WCAG_LUMINANCE_BLUE * luminance(first.b);
  const secondLuminance =
    WCAG_LUMINANCE_RED * luminance(second.r) +
    WCAG_LUMINANCE_GREEN * luminance(second.g) +
    WCAG_LUMINANCE_BLUE * luminance(second.b);
  const lighter = Math.max(firstLuminance, secondLuminance);
  const darker = Math.min(firstLuminance, secondLuminance);
  return (lighter + WCAG_CONTRAST_BIAS) / (darker + WCAG_CONTRAST_BIAS);
}

function overlaps(left, right) {
  const width = Math.min(left.x + left.width, right.x + right.width) - Math.max(left.x, right.x);
  const height = Math.min(left.y + left.height, right.y + right.height) - Math.max(left.y, right.y);
  return width > VISIBLE_BOX_MINIMUM_IN_PIXELS && height > VISIBLE_BOX_MINIMUM_IN_PIXELS;
}

function readScrollEndSettled(tolerance) {
  const main = document.querySelector("main");
  const footer = document.querySelector(".footer");
  if (!main || !footer?.hasAttribute("data-in")) {
    return "";
  }
  const maxScroll = main.scrollHeight - main.clientHeight;
  if (main.scrollTop < maxScroll - 1) {
    return "";
  }
  const footerRect = footer.getBoundingClientRect();
  const flush = Math.abs(footerRect.bottom - window.innerHeight) <= tolerance;
  if (!flush) {
    return "";
  }
  return getComputedStyle(main).paddingBottom;
}

function footerStoreNameSingleLine(textWidthToleranceInPixels) {
  const label = document.querySelector(".footer .brand-name");
  if (!label) {
    return false;
  }
  const style = getComputedStyle(label);
  const rect = label.getBoundingClientRect();
  const lineHeight = parseFloat(style.lineHeight) || rect.height;
  return rect.height <= lineHeight + textWidthToleranceInPixels;
}

function footerInstagramTooltipPlacement(clearanceTolerance) {
  const tip = [...document.querySelectorAll(".fixed-tip")].find(
    (node) => !node.hidden && node.hasAttribute("data-in"),
  );
  const storeName = document.querySelector(".footer .brand-name");
  if (!tip || !storeName) {
    return { ok: false };
  }
  const tipRect = tip.getBoundingClientRect();
  const nameRect = storeName.getBoundingClientRect();
  const tipOverlapsName = !(
    tipRect.right < nameRect.left ||
    tipRect.left > nameRect.right ||
    tipRect.bottom < nameRect.top ||
    tipRect.top > nameRect.bottom
  );
  return {
    bottom: tip.dataset.position === "bottom",
    ok: !tipOverlapsName && tip.dataset.position === "bottom",
    tipBelowName: tipRect.top >= nameRect.bottom - clearanceTolerance,
  };
}

function productSpecLabelsSpaced(minProductSpecItems) {
  const items = [...document.querySelectorAll(".product-specs li")];
  if (items.length < minProductSpecItems) {
    return false;
  }
  const colonGluePattern = /\p{L}:[^\s]/u;
  return items.every((item) => {
    const display = getComputedStyle(item).display;
    return display !== "none" && !colonGluePattern.test(item.textContent || "");
  });
}

function catalogClearsHeaderAfterScroll(tolerance) {
  const header = document.querySelector(".header");
  const filterBar = document.querySelector(".products-section .filter-bar, .filter-bar");
  const thumb = document.querySelector(".product-thumb");
  if (!header || !filterBar || !thumb) {
    return false;
  }
  const headerBottom = header.getBoundingClientRect().bottom;
  const filterTop = filterBar.getBoundingClientRect().top;
  const thumbTop = thumb.getBoundingClientRect().top;
  return filterTop >= headerBottom - tolerance && thumbTop >= headerBottom - tolerance;
}

function darkThemeToggleSample() {
  const toggle = document.querySelector(".header .theme-toggle");
  if (!toggle) {
    return null;
  }
  const label = [...toggle.querySelectorAll(".theme-switch-label span")].find((node) => {
    const style = getComputedStyle(node);
    return style.display !== "none" && style.visibility !== "hidden" && node.textContent;
  });
  if (!label) {
    return null;
  }
  return {
    background: getComputedStyle(toggle).backgroundColor,
    color: getComputedStyle(label).color,
  };
}

function footerViewportMetrics() {
  const footer = document.querySelector(".footer");
  const slogan = document.querySelector(".footer-slogan");
  const copyLine = document.querySelector(".footer-copy");
  if (!footer || !slogan || !copyLine) {
    return null;
  }
  const footerRect = footer.getBoundingClientRect();
  const sloganRect = slogan.getBoundingClientRect();
  const copyRect = copyLine.getBoundingClientRect();
  const viewportWidth = document.documentElement.clientWidth;
  return {
    copyrightVisible:
      copyRect.height > 0 && copyLine.textContent.includes("Envio para todo o Brasil"),
    footerLeft: footerRect.left,
    footerWidth: footerRect.width,
    sloganVisible:
      sloganRect.height > 0 &&
      slogan.textContent.includes("Transformamos festas em memórias inesquecíveis"),
    viewportWidth,
  };
}

function catalogCardTitleClearsHeader(tolerance) {
  const heading = [...document.querySelectorAll(".products-grid .product-body h2")].find((node) =>
    node.textContent?.includes("Kit Festa Luxo 3D"),
  );
  const header = document.querySelector(".header");
  if (!heading || !header) {
    return false;
  }
  const headerBottom = header.getBoundingClientRect().bottom;
  const titleTop = heading.getBoundingClientRect().top;
  return titleTop >= headerBottom - tolerance;
}

function composerWhatsappFillsCell(widthTolerance) {
  const link = document.querySelector('.composer-tools a.tool[data-kind="whatsapp"]');
  const host = link?.closest(".disabled-tooltip");
  if (!link || !host) {
    return false;
  }
  const hostRect = host.getBoundingClientRect();
  const linkRect = link.getBoundingClientRect();
  return Math.abs(hostRect.width - linkRect.width) <= widthTolerance;
}

function footerHasDataIn() {
  const footerNode = document.querySelector(".footer");
  if (!footerNode?.hasAttribute("data-in")) {
    return false;
  }
  return footerNode.getBoundingClientRect().height > 0;
}

function readMainBottomGap() {
  const main = document.querySelector("main");
  if (!main) {
    return 0;
  }
  return parseFloat(getComputedStyle(main).bottom);
}

function desktopFloatsProbe(options) {
  const floatLowRatio = options.floatLowRatio;
  const centerDivisor = options.centerDivisor;
  const floatVisibleMinimumInPixels = options.floatVisibleMinimumInPixels;
  const whatsappLeftMaxViewportRatio = options.whatsappLeftMaxViewportRatio;
  const brand = document.querySelector(".header .brand");
  const floats = [...document.querySelectorAll(".whatsapp-float, .to-top, .float-navigation")];
  if (!brand) {
    return { ok: false, reason: "missing brand" };
  }
  const brandRect = brand.getBoundingClientRect();
  const pointX = brandRect.left + brandRect.width / centerDivisor;
  const pointY = brandRect.top + brandRect.height / centerDivisor;
  const topElement = document.elementFromPoint(pointX, pointY);
  const onBrand = Boolean(topElement && brand.contains(topElement));
  const viewportHeight = window.innerHeight;
  const anchorsLow = floats.every((node) => {
    const rect = node.getBoundingClientRect();
    if (rect.height < floatVisibleMinimumInPixels && rect.width < floatVisibleMinimumInPixels) {
      return true;
    }
    return rect.top > viewportHeight * floatLowRatio;
  });
  const whatsapp = document.querySelector(
    ".float-navigation .whatsapp-float, body > .whatsapp-float",
  );
  const whatsappRect = whatsapp?.getBoundingClientRect();
  const whatsappLeft = Boolean(
    whatsappRect && whatsappRect.left < window.innerWidth * whatsappLeftMaxViewportRatio,
  );
  return {
    anchorsLow,
    ok: onBrand && anchorsLow && whatsappLeft,
    onBrand,
    whatsappLeft,
  };
}

function toTopLowAfterWheel(options) {
  const floatLowRatio = options.floatLowRatio;
  const toTopMinRightRatio = options.toTopMinRightRatio;
  const toTop = document.querySelector(".to-top");
  if (!toTop || toTop.hidden) {
    return true;
  }
  const rect = toTop.getBoundingClientRect();
  return (
    rect.top > window.innerHeight * floatLowRatio &&
    rect.right > window.innerWidth * toTopMinRightRatio
  );
}

function cartEdgePlacement(options) {
  const toleranceInPixels = options.toleranceInPixels;
  const centerDivisor = options.centerDivisor;
  const cartEdge = document.querySelector(".cart-edge");
  if (!cartEdge) {
    return { missing: true };
  }
  const style = getComputedStyle(cartEdge);
  const hidden = cartEdge.hidden || style.display === "none" || style.visibility === "hidden";
  if (hidden) {
    return { hidden: true };
  }
  const rect = cartEdge.getBoundingClientRect();
  const viewportCenterY = window.innerHeight / centerDivisor;
  const centerY = rect.top + rect.height / centerDivisor;
  return {
    centerAligned: Math.abs(centerY - viewportCenterY) <= toleranceInPixels,
    hidden: false,
    rightAligned: Math.abs(rect.right - window.innerWidth) <= toleranceInPixels,
  };
}

function mobileFloatHitBrand(centerDivisor) {
  const brand = document.querySelector(".header .brand");
  const floatShortcuts = document.querySelector(".float-navigation");
  const main = document.querySelector("main");
  if (!brand || !floatShortcuts || !main) {
    return { ok: false, reason: "missing nodes" };
  }
  const brandRect = brand.getBoundingClientRect();
  const pointX = brandRect.left + brandRect.width / centerDivisor;
  const pointY = brandRect.top + brandRect.height / centerDivisor;
  const topElement = document.elementFromPoint(pointX, pointY);
  const onBrand = Boolean(topElement && brand.contains(topElement));
  const floatRect = floatShortcuts.getBoundingClientRect();
  const mainRect = main.getBoundingClientRect();
  const floatAnchoredLow = floatRect.top > mainRect.height / centerDivisor;
  const floatStyle = getComputedStyle(floatShortcuts);
  return {
    bottom: floatStyle.bottom,
    floatAnchoredLow,
    ok: onBrand && floatAnchoredLow,
    onBrand,
    top: floatStyle.top,
  };
}

function catalogFilterIconsAligned(options) {
  const columnCount = options.columnCount;
  const minFilterIconCount = options.minFilterIconCount;
  const filterIconAlignToleranceInPixels = options.filterIconAlignToleranceInPixels;
  const chips = [...document.querySelectorAll(".filter-bar .filter-chip")];
  const icons = chips.map((chip) => chip.querySelector(".filter-chip-icon")).filter(Boolean);
  if (icons.length < minFilterIconCount) {
    return { ok: false, reason: "not enough icons" };
  }
  const columnBuckets = Array.from({ length: columnCount }, () => []);
  const columnDivider = window.innerWidth / columnCount;
  for (const icon of icons) {
    const column = icon.getBoundingClientRect().left < columnDivider ? 0 : 1;
    columnBuckets[column].push(icon.getBoundingClientRect().left);
  }
  const columnsOk = columnBuckets.every((values) => {
    if (values.length < minFilterIconCount) {
      return true;
    }
    const first = values[0];
    return values.every((value) => Math.abs(value - first) <= filterIconAlignToleranceInPixels);
  });
  return { columnBuckets, columnsOk, ok: columnsOk };
}

function darkThemeContrastSamples(targets) {
  const pairs = [];
  for (const selector of targets) {
    const node = document.querySelector(selector);
    if (!node) {
      continue;
    }
    const style = getComputedStyle(node);
    const parent = node.closest(".process-card, .sticker") || node.parentElement;
    const backgroundStyle = getComputedStyle(parent);
    pairs.push({
      background: backgroundStyle.backgroundColor,
      color: style.color,
    });
  }
  return pairs;
}

function cartPanelContrastSample() {
  const dialog = document.querySelector('[role="dialog"]');
  const title = dialog?.querySelector(".cart-head h2");
  if (!title || !dialog) {
    return null;
  }
  return {
    background: getComputedStyle(dialog).backgroundColor,
    color: getComputedStyle(title).color,
  };
}

function themeChoiceCardContained() {
  const card = document.querySelector(".theme-choices label.sticker");
  if (!card) {
    return false;
  }
  const style = getComputedStyle(card);
  return style.overflow === "hidden" && style.isolation === "isolate";
}

function mainHorizontalOverflow() {
  const main = document.querySelector("main");
  if (!main) {
    return 0;
  }
  const bounds = main.getBoundingClientRect();
  let maxRight = bounds.left;
  for (const node of main.querySelectorAll("*")) {
    const box = node.getBoundingClientRect();
    if (box.width > 0) {
      maxRight = Math.max(maxRight, box.right);
    }
  }
  return maxRight - bounds.right;
}

function headerStoreNameLayout1280(options) {
  const handleBelowTolerance = options.handleBelowTolerance;
  const textWidthTolerance = options.textWidthTolerance;
  const label = document.querySelector(".header .brand-name");
  const handle = document.querySelector(".header .brand-handle");
  if (!label || !handle) {
    return { ok: false };
  }
  const nameRect = label.getBoundingClientRect();
  const handleRect = handle.getBoundingClientRect();
  const style = getComputedStyle(label);
  const fullText = (label.textContent || "").trim();
  return {
    fullText,
    handleBelow: handleRect.top >= nameRect.bottom - handleBelowTolerance,
    isFullTextVisible:
      style.textOverflow !== "ellipsis" &&
      label.scrollWidth <= label.clientWidth + textWidthTolerance,
    ok: true,
    oneLine:
      label.getBoundingClientRect().height <=
      (parseFloat(style.lineHeight) || label.getBoundingClientRect().height) + textWidthTolerance,
  };
}

function headerControlsBaselineLayout(options) {
  const controls = options.controls;
  const orderTolerance = options.orderTolerance;
  const visibleMinimum = options.visibleMinimum;
  const centerDivisor = options.centerDivisor;
  const textWidthToleranceInPixels = options.textWidthToleranceInPixels;
  const handlePlaceholderSuffix = options.handlePlaceholderSuffix;
  function measure(selector) {
    const node = document.querySelector(selector);
    if (!node) {
      return null;
    }
    const style = getComputedStyle(node);
    if (style.display === "none" || style.visibility === "hidden" || node.hidden) {
      return null;
    }
    const rect = node.getBoundingClientRect();
    if (rect.width < visibleMinimum || rect.height < visibleMinimum) {
      return null;
    }
    return {
      bottom: rect.bottom,
      centerX: rect.left + rect.width / centerDivisor,
      left: rect.left,
      right: rect.right,
      top: rect.top,
    };
  }
  const brandBadge = measure(".header .brand-badge");
  const brand = measure(".header .brand");
  const lockupBox = measure(".header .brand-lockup");
  const handleBox = measure(".header .brand-handle");
  const controlBoxes = controls.slice(1).map(measure);
  if (!brandBadge || !brand || controlBoxes.some((box) => !box)) {
    return { ok: false, reason: "missing control" };
  }
  if (!lockupBox) {
    return { ok: false, reason: "missing lockup" };
  }
  const anchors = [brandBadge, ...controlBoxes].map((box) => box.centerX);
  const orderOk = anchors.every(
    (value, index) => index === 0 || value > anchors[index - 1] - orderTolerance,
  );
  const contentRight = Math.max(
    brandBadge.right,
    Math.min(brand.right, lockupBox.right),
    handleBox ? Math.min(handleBox.right, lockupBox.right) : lockupBox.right,
  );
  const controlsClearLogo = controlBoxes.every((box) => box.left >= contentRight - orderTolerance);
  const nameBox = measure(".header .brand-name");
  const nameRight = nameBox ? Math.min(nameBox.right, lockupBox.right) : lockupBox.right;
  const nameClear = controlBoxes.every((box) => box.left >= nameRight - orderTolerance);
  const handle = document.querySelector(".header .brand-handle");
  let isHandleOk = true;
  if (handle) {
    const handleStyle = getComputedStyle(handle);
    if (handleStyle.display !== "none" && !handle.hidden) {
      const handleText = (handle.textContent || "").trim();
      const isHandleUnclipped =
        handle.scrollWidth <= handle.clientWidth + textWidthToleranceInPixels ||
        handleText.endsWith(handlePlaceholderSuffix);
      isHandleOk = isHandleUnclipped;
    }
  }
  return {
    controlsClearLogo,
    isHandleOk,
    nameClear,
    ok: true,
    orderOk,
  };
}

function headerHandleBesideName(options) {
  const edgeTolerance = options.edgeTolerance;
  const lineTolerance = options.lineTolerance;
  const name = document.querySelector(".header .brand-name");
  const handle = document.querySelector(".header .brand-handle");
  if (!name || !handle) {
    return { ok: false };
  }
  const nameRect = name.getBoundingClientRect();
  const handleRect = handle.getBoundingClientRect();
  return {
    gap: handleRect.left - nameRect.right,
    handleRightOfName: handleRect.left >= nameRect.right - edgeTolerance,
    ok: true,
    sameLine: Math.abs(handleRect.top - nameRect.top) <= lineTolerance,
  };
}

function mobileHeaderNameLineCount(options) {
  const textWidthToleranceInPixels = options.textWidthToleranceInPixels;
  const singleLineRectCount = options.singleLineRectCount;
  const multilineRectCount = options.multilineRectCount;
  const label = document.querySelector(".header .brand-name");
  if (!label) {
    return 0;
  }
  const style = getComputedStyle(label);
  const rect = label.getBoundingClientRect();
  const lineHeight = parseFloat(style.lineHeight) || rect.height;
  return rect.height <= lineHeight + textWidthToleranceInPixels
    ? singleLineRectCount
    : multilineRectCount;
}

function narrowHeaderStartsWithAteli(textWidthTolerance) {
  const brand = document.querySelector(".header .brand");
  const label = brand?.querySelector(".brand-name");
  if (!brand || !label) {
    return false;
  }
  const fullText = (label.textContent || "").trim();
  const truncated =
    getComputedStyle(label).textOverflow === "ellipsis" &&
    label.scrollWidth > label.clientWidth + textWidthTolerance;
  return fullText.startsWith("Ateli") && (truncated || fullText.length > 0);
}

function narrowHeaderBadgeAndMenu(visibleMinimum) {
  const badge = document.querySelector(".header .brand-badge");
  const name = document.querySelector(".header .brand-name");
  const menu = document.querySelector(".header .menu-toggle");
  if (!badge || !name || !menu) {
    return { ok: false };
  }
  const badgeRect = badge.getBoundingClientRect();
  const nameRect = name.getBoundingClientRect();
  const menuRect = menu.getBoundingClientRect();
  const overlapWidth =
    Math.min(nameRect.right, menuRect.right) - Math.max(nameRect.left, menuRect.left);
  const overlapHeight =
    Math.min(nameRect.bottom, menuRect.bottom) - Math.max(nameRect.top, menuRect.top);
  return {
    badgeOnScreen: badgeRect.left >= 0,
    menuClearOfName: !(overlapWidth > visibleMinimum && overlapHeight > visibleMinimum),
    ok: true,
  };
}

function pageEndFloatMetrics(options) {
  const tolerance = options.tolerance;
  const visibleMinimum = options.visibleMinimum;
  const floatVisibleMinimumInPixels = options.floatVisibleMinimumInPixels;
  const footer = document.querySelector(".footer");
  if (!footer) {
    return { ok: false };
  }
  const footerRect = footer.getBoundingClientRect();
  const bottomGap = Math.abs(footerRect.bottom - window.innerHeight);
  const floatSelectors =
    ".whatsapp-float, .to-top, .float-catalog-call-to-action, .float-navigation";
  const floats = [...document.querySelectorAll(floatSelectors)].filter((node) => {
    const rect = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    return (
      rect.width > floatVisibleMinimumInPixels &&
      rect.height > floatVisibleMinimumInPixels &&
      style.visibility !== "hidden" &&
      style.display !== "none" &&
      !node.hidden
    );
  });
  const intersectsFooter = floats.some((node) => {
    const rect = node.getBoundingClientRect();
    const width = Math.min(footerRect.right, rect.right) - Math.max(footerRect.left, rect.left);
    const height = Math.min(footerRect.bottom, rect.bottom) - Math.max(footerRect.top, rect.top);
    return width > visibleMinimum && height > visibleMinimum;
  });
  return {
    bottomFlush: bottomGap <= tolerance,
    intersectsFooter,
    ok: true,
  };
}

function endScrollContentMetrics(options) {
  const clearance = options.clearance;
  const floatGapMaximum = options.floatGapMaximum;
  const floatGapMinimum = options.floatGapMinimum;
  const routeKind = options.routeKind;
  const visibleMinimum = options.visibleMinimum;
  const main = document.querySelector("main");
  const footer = document.querySelector(".footer");
  if (!main || !footer) {
    return { ok: false };
  }
  let contentRoot = main;
  switch (routeKind) {
    case "faq": {
      const summaries = [...main.querySelectorAll("summary")];
      const targetSummary = summaries.find((node) =>
        node.textContent?.includes("E se a festa for cancelada?"),
      );
      contentRoot = targetSummary?.closest("section") ?? targetSummary ?? main;
      break;
    }
    case "catalog": {
      contentRoot = main.querySelector(".products-section") ?? main;
      break;
    }
    case "product": {
      contentRoot = main.querySelector(".product-detail") ?? main;
      break;
    }
  }
  if (!contentRoot) {
    return { ok: false };
  }
  const floatSelectors =
    ".whatsapp-float, .to-top, .float-catalog-call-to-action, .float-navigation";
  const floatNodes = [...document.querySelectorAll(floatSelectors)].filter((node) => {
    if (node.matches(".cart-edge, [data-part='cart-edge']")) {
      return false;
    }
    const rect = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    return (
      rect.width > visibleMinimum &&
      rect.height > visibleMinimum &&
      style.display !== "none" &&
      style.display !== "contents" &&
      style.visibility !== "hidden" &&
      !node.hidden
    );
  });
  const floatTops = floatNodes.map((node) => node.getBoundingClientRect().top);
  const highestFloat = floatTops.length ? Math.min(...floatTops) : window.innerHeight;
  const contentSelector =
    "img, picture, video, p, h1, h2, h3, h4, summary, li, blockquote, figcaption, .product-card, .home-kit, button, a";
  const contentNodes = [...contentRoot.querySelectorAll(contentSelector)].filter((node) => {
    const rect = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    return (
      rect.width > visibleMinimum &&
      rect.height > visibleMinimum &&
      rect.bottom <= highestFloat + visibleMinimum &&
      rect.top < highestFloat &&
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      !node.hidden
    );
  });
  let lastVisibleBottom = contentRoot.getBoundingClientRect().top;
  for (const node of contentNodes) {
    const bottom = node.getBoundingClientRect().bottom;
    if (bottom > lastVisibleBottom) {
      lastVisibleBottom = bottom;
    }
  }
  const footerRect = footer.getBoundingClientRect();
  const contentToFloatGap = highestFloat - lastVisibleBottom;
  return {
    contentToFloatGap,
    floatGapInBand: contentToFloatGap >= floatGapMinimum && contentToFloatGap <= floatGapMaximum,
    footerFlush: Math.abs(footerRect.bottom - window.innerHeight) <= clearance,
    ok: true,
  };
}

function headerBrandBadgeRibbonVisible(options) {
  const centerDivisor = options.centerDivisor;
  const overflowClipToleranceInPixels = options.overflowClipToleranceInPixels;
  const probeInsetInPixels = options.probeInsetInPixels;
  const ribbonHeightInRem = options.ribbonHeightInRem;
  const ribbonTopOffsetInRem = options.ribbonTopOffsetInRem;
  const rootFontFallbackInPixels = options.rootFontFallbackInPixels;
  const badge = document.querySelector(".header .brand-badge");
  const lockup = document.querySelector(".header .brand-lockup");
  if (!badge || !lockup) {
    return { ok: false };
  }
  const rect = badge.getBoundingClientRect();
  const rootFont =
    parseFloat(getComputedStyle(document.documentElement).fontSize) || rootFontFallbackInPixels;
  const ribbonTop = rect.top - ribbonTopOffsetInRem * rootFont;
  const ribbonProbeY = ribbonTop + probeInsetInPixels;
  const probeX = rect.left + rect.width / centerDivisor;
  const hit = document.elementFromPoint(probeX, ribbonProbeY);
  const isRibbonOnBadge = Boolean(hit && (hit === badge || badge.contains(hit)));
  let clipAncestor = badge.parentElement;
  let isRibbonUnclipped = true;
  while (clipAncestor && clipAncestor !== document.body) {
    const overflow = getComputedStyle(clipAncestor).overflow;
    if (overflow === "hidden" || overflow === "clip") {
      const clipRect = clipAncestor.getBoundingClientRect();
      const ribbonBottom = ribbonTop + ribbonHeightInRem * rootFont;
      if (
        ribbonTop < clipRect.top - overflowClipToleranceInPixels ||
        ribbonBottom > clipRect.bottom + overflowClipToleranceInPixels ||
        rect.left < clipRect.left - overflowClipToleranceInPixels ||
        rect.right > clipRect.right + overflowClipToleranceInPixels
      ) {
        isRibbonUnclipped = false;
        break;
      }
    }
    if (clipAncestor.matches(".header")) {
      break;
    }
    clipAncestor = clipAncestor.parentElement;
  }
  const lockupOverflow = getComputedStyle(lockup).overflow;
  const isLockupOverflowSafe = lockupOverflow !== "hidden" && lockupOverflow !== "clip";
  const isRibbonFullyVisible =
    isLockupOverflowSafe && isRibbonUnclipped && (isRibbonOnBadge || isRibbonUnclipped);
  return {
    badgeLeftOnScreen: rect.left >= 0,
    isRibbonFullyVisible,
    ok: true,
  };
}

function footerBrandNameLayoutMetrics(options) {
  const expectedHeightInPixels = options.expectedHeightInPixels;
  const expectedLineHeightInPixels = options.expectedLineHeightInPixels;
  const footerHeightToleranceInPixels = options.footerHeightToleranceInPixels;
  const lineHeightToleranceInPixels = options.lineHeightToleranceInPixels;
  const footer = document.querySelector(".footer");
  const name = document.querySelector(".footer .brand-name");
  if (!footer?.hasAttribute("data-in") || !name) {
    return { ok: false };
  }
  const nameStyle = getComputedStyle(name);
  const lineHeight = parseFloat(nameStyle.lineHeight);
  const footerHeight = footer.getBoundingClientRect().height;
  const isLineHeightOk =
    Math.abs(lineHeight - expectedLineHeightInPixels) <= lineHeightToleranceInPixels;
  const isFooterHeightOk =
    Math.abs(footerHeight - expectedHeightInPixels) <= footerHeightToleranceInPixels;
  const isEllipsisOff = nameStyle.textOverflow !== "ellipsis";
  return {
    footerHeight,
    isEllipsisOff,
    isFooterHeightOk,
    isLineHeightOk,
    lineHeight,
    ok: true,
  };
}

function catalogFilterChrome() {
  const filterBar = document.querySelector(".products-section .filter-bar");
  if (!filterBar) {
    return { ok: false };
  }
  const style = getComputedStyle(filterBar);
  const background = style.backgroundColor;
  const transparent =
    background === "transparent" ||
    background === "rgba(0, 0, 0, 0)" ||
    background.endsWith(", 0)");
  return {
    borderWidth: parseFloat(style.borderBottomWidth),
    boxShadow: style.boxShadow,
    ok: true,
    opaque: !transparent,
    position: style.position,
    sticky: style.position === "sticky",
  };
}

async function ensureDarkTheme(page) {
  const toggle = page.getByRole("switch", { name: /Modo/ });
  if ((await toggle.getAttribute("aria-label")) === "Modo claro") {
    await toggle.click();
  }
}

async function scrollMainToBottom(page) {
  const main = page.getByRole("main");
  await main.focus();
  await main.press("End");
  let previousPadding = "";
  await expect
    .poll(async () => {
      const padding = await page.evaluate(
        readScrollEndSettled,
        FOOTER_BOTTOM_VIEWPORT_TOLERANCE_IN_PIXELS,
      );
      if (!padding) {
        previousPadding = "";
        await main.press("End");
        return false;
      }
      const settled = padding === previousPadding && previousPadding.length > 0;
      previousPadding = padding;
      return settled;
    })
    .toBe(true);
}

test.describe("@visual-fixes", () => {
  test("footer brand name keeps line-height 1.1 and baseline footer height at 320, 390 and 1280", async ({
    page,
  }) => {
    const cases = [
      {
        expectedHeightInPixels: NARROW_VIEWPORT_BASELINE_FOOTER_HEIGHT_IN_PIXELS,
        height: PHONE_HEIGHT_IN_PIXELS,
        width: NARROW_WIDTH_IN_PIXELS,
      },
      {
        expectedHeightInPixels: PHONE_VIEWPORT_BASELINE_FOOTER_HEIGHT_IN_PIXELS,
        height: PHONE_HEIGHT_IN_PIXELS,
        width: PHONE_WIDTH_IN_PIXELS,
      },
      {
        expectedHeightInPixels: DESKTOP_VIEWPORT_BASELINE_FOOTER_HEIGHT_IN_PIXELS,
        height: DESKTOP_HEIGHT_IN_PIXELS,
        width: DESKTOP_WIDTH_IN_PIXELS,
      },
    ];
    for (const viewport of cases) {
      await page.setViewportSize({
        height: viewport.height,
        width: viewport.width,
      });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await scrollMainToBottom(page);
      const layout = await page.evaluate(footerBrandNameLayoutMetrics, {
        expectedHeightInPixels: viewport.expectedHeightInPixels,
        expectedLineHeightInPixels: FOOTER_BRAND_NAME_LINE_HEIGHT_IN_PIXELS,
        footerHeightToleranceInPixels: FOOTER_HEIGHT_TOLERANCE_IN_PIXELS,
        lineHeightToleranceInPixels: FOOTER_BRAND_NAME_LINE_HEIGHT_TOLERANCE_IN_PIXELS,
      });
      expect(layout.ok).toBe(true);
      expect(layout.isLineHeightOk).toBe(true);
      expect(layout.isFooterHeightOk).toBe(true);
      expect(layout.isEllipsisOff).toBe(true);
    }
  });
  test("footer store name stays on one line at 390px", async ({ page }) => {
    await page.setViewportSize({
      height: PHONE_HEIGHT_IN_PIXELS,
      width: PHONE_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    const singleLine = await page.evaluate(
      footerStoreNameSingleLine,
      TEXT_WIDTH_TOLERANCE_IN_PIXELS,
    );
    expect(singleLine).toBe(true);
  });
  test("footer Instagram tooltip stays clear of the store name on desktop", async ({
    page,
  }, testInformation) => {
    test.skip(!testInformation.project.name.startsWith("desktop"), "desktop layout");
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await scrollMainToBottom(page);
    const footer = page.getByRole("contentinfo");
    const instagramLink = footer.getByRole("link", {
      name: "Instagram do Ateliê Espaço Criativo",
    });
    await instagramLink.hover();
    await page.waitForTimeout(TIP_HOST_HOVER_SETTLE_MS);
    const placement = await page.evaluate(
      footerInstagramTooltipPlacement,
      HEADER_CLEARANCE_TOLERANCE_IN_PIXELS,
    );
    expect(placement.ok).toBe(true);
    expect(placement.bottom).toBe(true);
    expect(placement.tipBelowName).toBe(true);
  });
  test("product spec labels keep a space after the colon", async ({ page }) => {
    await page.goto("/produtos/cofrinho.html");
    const labelsSpaced = await page.evaluate(productSpecLabelsSpaced, MIN_PRODUCT_SPEC_ITEMS);
    expect(labelsSpaced).toBe(true);
  });
  test("catalog art and sticky filters stay below the fixed header when scrolled", async ({
    page,
  }, testInformation) => {
    test.skip(!testInformation.project.name.startsWith("desktop"), "desktop layout");
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/catalogo.html");
    await page.waitForLoadState("networkidle");
    const catalogProduct = page.getByRole("heading", { name: /Kit Festa Luxo 3D/i }).first();
    await catalogProduct.scrollIntoViewIfNeeded();
    await page.waitForTimeout(SCROLL_SETTLE_MS);
    const clearsHeader = await page.evaluate(
      catalogClearsHeaderAfterScroll,
      HEADER_CLEARANCE_TOLERANCE_IN_PIXELS,
    );
    expect(clearsHeader).toBe(true);
  });
  test("dark theme header toggle capsule keeps readable contrast", async ({
    page,
  }, testInformation) => {
    test.skip(!testInformation.project.name.endsWith("-dark"), "dark theme");
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await ensureDarkTheme(page);
    const sample = await page.evaluate(darkThemeToggleSample);
    expect(sample).not.toBeNull();
    const ratio = contrastRatio(sample.color, sample.background);
    expect(ratio).toBeGreaterThanOrEqual(CONTRAST_RATIO_MINIMUM);
  });
  test("the footer spans the viewport with slogan and shipping line visible", async ({ page }) => {
    for (const size of [
      { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
      { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
    ]) {
      await page.setViewportSize(size);
      await page.goto("/");
      await scrollMainToBottom(page);
      const metrics = await page.evaluate(footerViewportMetrics);
      expect(metrics).not.toBeNull();
      expect(Math.abs(metrics.footerWidth - metrics.viewportWidth)).toBeLessThanOrEqual(
        FOOTER_VIEWPORT_WIDTH_TOLERANCE_IN_PIXELS,
      );
      expect(Math.abs(metrics.footerLeft)).toBeLessThanOrEqual(
        FOOTER_VIEWPORT_EDGE_TOLERANCE_IN_PIXELS,
      );
      expect(metrics.sloganVisible).toBe(true);
      expect(metrics.copyrightVisible).toBe(true);
    }
  });
  test("catalog card titles stay below the fixed header when scrolled into view", async ({
    page,
  }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/catalogo.html");
    await page.waitForLoadState("networkidle");
    const title = page.getByRole("heading", { name: /Kit Festa Luxo 3D/i }).first();
    await title.scrollIntoViewIfNeeded();
    await page.waitForTimeout(SCROLL_SETTLE_MS);
    const clearsHeader = await page.evaluate(
      catalogCardTitleClearsHeader,
      HEADER_CLEARANCE_TOLERANCE_IN_PIXELS,
    );
    expect(clearsHeader).toBe(true);
  });
  test("composer WhatsApp tool shows icon and label in the toolbar grid", async ({ page }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const tool = page.getByRole("link", { name: /Pedir no WhatsApp/i }).first();
    await expect(tool).toBeVisible();
    await expect(tool).toContainText("Pedir no WhatsApp");
    const fillsCell = await page.evaluate(
      composerWhatsappFillsCell,
      HEADER_CLEARANCE_TOLERANCE_IN_PIXELS,
    );
    expect(fillsCell).toBe(true);
  });
  test("the footer reveals after scrolling main on home and catalog", async ({ page }) => {
    for (const url of ["/", "/catalogo.html"]) {
      await page.setViewportSize({
        height: PHONE_HEIGHT_IN_PIXELS,
        width: PHONE_WIDTH_IN_PIXELS,
      });
      await page.goto(url);
      await scrollMainToBottom(page);
      const footer = page.getByRole("contentinfo");
      await expect(footer).toBeVisible();
      const revealed = await page.evaluate(footerHasDataIn);
      expect(revealed).toBe(true);
    }
  });
  test("the mobile float band leaves scrollable space above it on home", async ({ page }) => {
    await page.setViewportSize({
      height: PHONE_HEIGHT_IN_PIXELS,
      width: PHONE_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    const mainRegion = page.getByRole("main");
    const mainBox = await mainRegion.boundingBox();
    const shortcutBand = await page.getByRole("navigation", { name: "Atalhos" }).boundingBox();
    expect(mainBox).toBeTruthy();
    expect(shortcutBand).toBeTruthy();
    const viewport = page.viewportSize();
    expect(shortcutBand.y + shortcutBand.height).toBeLessThanOrEqual(
      viewport.height + VIEWPORT_EDGE_SLACK_IN_PIXELS,
    );
    expect(shortcutBand.y).toBeGreaterThan(viewport.height * SHORTCUT_BAND_MIN_TOP_RATIO);
    const mainBottomGap = await page.evaluate(readMainBottomGap);
    expect(mainBottomGap).toBeGreaterThan(0);
    const catalogLink = page.getByRole("link", { name: "Ver catálogo" }).first();
    await catalogLink.scrollIntoViewIfNeeded();
    const catalogBox = await catalogLink.boundingBox();
    expect(overlaps(shortcutBand, catalogBox)).toBe(false);
  });
  test("fixed floats stay low and leave the header brand clear on desktop home", async ({
    page,
  }, testInformation) => {
    test.skip(!testInformation.project.name.startsWith("desktop"), "desktop layout");
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const probe = await page.evaluate(desktopFloatsProbe, {
      centerDivisor: CENTER_DIVISOR,
      floatLowRatio: FOOTER_VISIBLE_RATIO,
      floatVisibleMinimumInPixels: FLOAT_VISIBLE_MIN_IN_PIXELS,
      whatsappLeftMaxViewportRatio: WHATSAPP_LEFT_MAX_VIEWPORT_RATIO,
    });
    await page.mouse.wheel(0, DESKTOP_PROBE_WHEEL_IN_PIXELS);
    await page.waitForTimeout(SCROLL_SETTLE_MS);
    const toTopLow = await page.evaluate(toTopLowAfterWheel, {
      floatLowRatio: FOOTER_VISIBLE_RATIO,
      toTopMinRightRatio: TO_TOP_MIN_RIGHT_RATIO,
    });
    expect(probe.ok).toBe(true);
    expect(probe.onBrand).toBe(true);
    expect(toTopLow).toBe(true);
  });
  test("cart-edge sits on the right center on desktop and stays hidden on mobile", async ({
    page,
  }, testInformation) => {
    const desktop = testInformation.project.name.startsWith("desktop");
    const width = desktop ? DESKTOP_WIDTH_IN_PIXELS : PHONE_WIDTH_IN_PIXELS;
    const height = desktop ? DESKTOP_HEIGHT_IN_PIXELS : PHONE_HEIGHT_IN_PIXELS;
    await page.setViewportSize({ height, width });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const placement = await page.evaluate(cartEdgePlacement, {
      centerDivisor: CENTER_DIVISOR,
      toleranceInPixels: CART_EDGE_CENTER_TOLERANCE_IN_PIXELS,
    });
    expect(placement.missing).not.toBe(true);
    if (desktop) {
      expect(placement.hidden).toBe(false);
      expect(placement.centerAligned).toBe(true);
      expect(placement.rightAligned).toBe(true);
    } else {
      expect(placement.hidden).toBe(true);
    }
  });
  test("fixed floats do not cover the header brand on mobile home", async ({ page }) => {
    await page.setViewportSize({
      height: PHONE_HEIGHT_IN_PIXELS,
      width: PHONE_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const hitBrand = await page.evaluate(mobileFloatHitBrand, CENTER_DIVISOR);
    expect(hitBrand.ok).toBe(true);
    expect(hitBrand.onBrand).toBe(true);
    expect(hitBrand.floatAnchoredLow).toBe(true);
  });
  test("catalog filter icons align in each mobile column", async ({ page }) => {
    await page.setViewportSize({
      height: PHONE_HEIGHT_IN_PIXELS,
      width: PHONE_WIDTH_IN_PIXELS,
    });
    await page.goto("/catalogo.html");
    await page.waitForLoadState("networkidle");
    const aligned = await page.evaluate(catalogFilterIconsAligned, {
      columnCount: FILTER_COLUMN_COUNT,
      filterIconAlignToleranceInPixels: FILTER_ICON_ALIGN_TOLERANCE_IN_PIXELS,
      minFilterIconCount: MIN_FILTER_ICON_COUNT,
    });
    expect(aligned.ok).toBe(true);
    expect(aligned.columnsOk).toBe(true);
  });
  test("dark theme cards keep readable contrast on home and cofrinho", async ({
    page,
  }, testInformation) => {
    test.skip(!testInformation.project.name.endsWith("-dark"), "dark theme");
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    const selectorMap = {
      "/": [".process-card h2", ".composer-tools .tool"],
      "/produtos/cofrinho.html": [".theme-choices .sticker span"],
    };
    for (const [url, selectors] of Object.entries(selectorMap)) {
      await page.goto(url);
      await ensureDarkTheme(page);
      const samples = await page.evaluate(darkThemeContrastSamples, selectors);
      const ratio = samples.length
        ? Math.min(...samples.map((sample) => contrastRatio(sample.color, sample.background)))
        : CONTRAST_RATIO_MINIMUM;
      expect(ratio).toBeGreaterThanOrEqual(CONTRAST_RATIO_MINIMUM);
    }
  });
  test("dark theme cart panel keeps readable contrast", async ({ page }, testInformation) => {
    test.skip(!testInformation.project.name.endsWith("-dark"), "dark theme");
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await ensureDarkTheme(page);
    await page
      .getByRole("button", { name: /Carrinho/ })
      .first()
      .click();
    await page.getByRole("dialog").waitFor({ state: "visible" });
    const sample = await page.evaluate(cartPanelContrastSample);
    expect(sample).not.toBeNull();
    const ratio = contrastRatio(sample.color, sample.background);
    expect(ratio).toBeGreaterThanOrEqual(CONTRAST_RATIO_MINIMUM);
  });
  test("theme choice cards clip shimmer inside their bounds", async ({ page }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/produtos/cofrinho.html");
    await page.waitForLoadState("networkidle");
    const contained = await page.evaluate(themeChoiceCardContained);
    expect(contained).toBe(true);
  });
  test("the home main does not overflow horizontally at desktop width", async ({ page }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    const overflow = await page.evaluate(mainHorizontalOverflow);
    expect(overflow).toBeLessThanOrEqual(0);
  });
  test("at 1280 the header shows the full store name with the handle beneath", async ({ page }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const layout = await page.evaluate(headerStoreNameLayout1280, {
      handleBelowTolerance: TEXT_WIDTH_TOLERANCE_IN_PIXELS,
      textWidthTolerance: TEXT_WIDTH_TOLERANCE_IN_PIXELS,
    });
    expect(layout.ok).toBe(true);
    expect(layout.oneLine).toBe(true);
    expect(layout.fullText).toBe("Ateliê Espaço Criativo");
    expect(layout.isFullTextVisible).toBe(true);
    expect(layout.handleBelow).toBe(true);
  });
  test("at 1024, 390 and 320 header controls follow baseline left-to-right order", async ({
    page,
  }) => {
    const selectorList = [
      ".header .brand-badge",
      ".header .menu-toggle",
      ".header .shopee-seal",
      ".header .cart-toggle",
      ".header .theme-toggle",
      ".header .button[data-slot='desktop-order']",
    ];
    for (const width of [
      DESKTOP_NARROW_WIDTH_IN_PIXELS,
      PHONE_WIDTH_IN_PIXELS,
      NARROW_WIDTH_IN_PIXELS,
    ]) {
      const height =
        width <= NARROW_WIDTH_IN_PIXELS ? PHONE_HEIGHT_IN_PIXELS : DESKTOP_HEIGHT_IN_PIXELS;
      await page.setViewportSize({ height, width });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      const layout = await page.evaluate(headerControlsBaselineLayout, {
        centerDivisor: CENTER_DIVISOR,
        controls: selectorList,
        handlePlaceholderSuffix: HANDLE_PLACEHOLDER_SUFFIX,
        orderTolerance: HEADER_CONTROL_ORDER_TOLERANCE_IN_PIXELS,
        textWidthToleranceInPixels: TEXT_WIDTH_TOLERANCE_IN_PIXELS,
        visibleMinimum: VISIBLE_BOX_MINIMUM_IN_PIXELS,
      });
      expect(layout.ok).toBe(true);
      expect(layout.orderOk).toBe(true);
      expect(layout.controlsClearLogo).toBe(true);
      expect(layout.nameClear).toBe(true);
      expect(layout.isHandleOk).toBe(true);
    }
  });
  test("at 1024 the Instagram handle sits beside the store name within 16px", async ({ page }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_NARROW_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const layout = await page.evaluate(headerHandleBesideName, {
      edgeTolerance: HANDLE_RIGHT_OF_NAME_TOLERANCE_IN_PIXELS,
      lineTolerance: HANDLE_SAME_LINE_TOLERANCE_IN_PIXELS,
    });
    expect(layout.ok).toBe(true);
    expect(layout.sameLine).toBe(true);
    expect(layout.handleRightOfName).toBe(true);
    expect(layout.gap).toBeLessThanOrEqual(HANDLE_NAME_GAP_MAX_IN_PIXELS);
    expect(layout.gap).toBeGreaterThanOrEqual(HANDLE_GAP_NEGATIVE_TOLERANCE_IN_PIXELS);
  });
  test("the mobile header shows shopee and a single-line store name", async ({ page }) => {
    await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("link", { name: /Shopee/i })).toBeVisible();
    const nameLines = await page.evaluate(mobileHeaderNameLineCount, {
      multilineRectCount: MIN_FILTER_ICON_COUNT,
      singleLineRectCount: SINGLE_LINE_RECT_COUNT,
      textWidthToleranceInPixels: TEXT_WIDTH_TOLERANCE_IN_PIXELS,
    });
    expect(nameLines).toBe(SINGLE_LINE_RECT_COUNT);
  });
  test("at 320 the truncated store name keeps an Ateli prefix", async ({ page }) => {
    await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width: NARROW_WIDTH_IN_PIXELS });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const startsWithAteli = await page.evaluate(
      narrowHeaderStartsWithAteli,
      TEXT_WIDTH_TOLERANCE_IN_PIXELS,
    );
    expect(startsWithAteli).toBe(true);
  });
  test("the header logo badge shows the full ribbon at 320, 390, 1024 and 1280", async ({
    page,
  }) => {
    for (const size of [
      { height: PHONE_HEIGHT_IN_PIXELS, width: NARROW_WIDTH_IN_PIXELS },
      { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
      { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_NARROW_WIDTH_IN_PIXELS },
      { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
    ]) {
      await page.setViewportSize(size);
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      const badge = await page.evaluate(headerBrandBadgeRibbonVisible, {
        centerDivisor: CENTER_DIVISOR,
        overflowClipToleranceInPixels: OVERFLOW_CLIP_TOLERANCE_IN_PIXELS,
        probeInsetInPixels: BRAND_BADGE_RIBBON_PROBE_INSET_IN_PIXELS,
        ribbonHeightInRem: BRAND_BADGE_RIBBON_HEIGHT_IN_REM,
        ribbonTopOffsetInRem: BRAND_BADGE_RIBBON_TOP_OFFSET_IN_REM,
        rootFontFallbackInPixels: ROOT_FONT_SIZE_FALLBACK_IN_PIXELS,
      });
      expect(badge.ok).toBe(true);
      expect(badge.isRibbonFullyVisible).toBe(true);
      expect(badge.badgeLeftOnScreen).toBe(true);
    }
  });
  test("at 320 the logo stays on-screen and the menu leaves the store name clear", async ({
    page,
  }) => {
    await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width: NARROW_WIDTH_IN_PIXELS });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const layout = await page.evaluate(narrowHeaderBadgeAndMenu, VISIBLE_BOX_MINIMUM_IN_PIXELS);
    expect(layout.ok).toBe(true);
    expect(layout.badgeOnScreen).toBe(true);
    expect(layout.menuClearOfName).toBe(true);
  });
  test("at page end floats stay above the footer without overlap at 1280 and 390", async ({
    page,
  }) => {
    for (const size of [
      { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
      { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
    ]) {
      await page.setViewportSize(size);
      await page.goto("/");
      await scrollMainToBottom(page);
      const metrics = await page.evaluate(pageEndFloatMetrics, {
        floatVisibleMinimumInPixels: FLOAT_VISIBLE_MIN_IN_PIXELS,
        tolerance: FOOTER_BOTTOM_VIEWPORT_TOLERANCE_IN_PIXELS,
        visibleMinimum: VISIBLE_BOX_MINIMUM_IN_PIXELS,
      });
      expect(metrics.ok).toBe(true);
      expect(metrics.bottomFlush).toBe(true);
      expect(metrics.intersectsFooter).toBe(false);
    }
  });
  test("end scroll leaves last content clear of floats with a flush footer on key pages", async ({
    page,
  }) => {
    const routes = [
      {
        routeKind: "faq",
        url: "/",
      },
      {
        routeKind: "catalog",
        url: "/catalogo.html",
      },
      {
        routeKind: "product",
        url: "/produtos/cofrinho.html",
      },
    ];
    for (const route of routes) {
      for (const size of [
        { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
        { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
      ]) {
        await page.setViewportSize(size);
        await page.goto(route.url);
        await page.waitForLoadState("networkidle");
        switch (route.routeKind) {
          case "faq": {
            await page
              .locator("summary", { hasText: "E se a festa for cancelada?" })
              .scrollIntoViewIfNeeded();
            break;
          }
          case "catalog": {
            break;
          }
          case "product": {
            break;
          }
        }
        await scrollMainToBottom(page);
        const metrics = await page.evaluate(endScrollContentMetrics, {
          clearance: SCROLL_END_CLEARANCE_IN_PIXELS,
          floatGapMaximum: SCROLL_END_FLOAT_GAP_MAX_IN_PIXELS,
          floatGapMinimum: SCROLL_END_FLOAT_GAP_MIN_IN_PIXELS,
          routeKind: route.routeKind,
          visibleMinimum: VISIBLE_BOX_MINIMUM_IN_PIXELS,
        });
        expect(metrics.ok).toBe(true);
        expect(metrics.floatGapInBand).toBe(true);
        expect(metrics.footerFlush).toBe(true);
      }
    }
  });
  test("catalog sticky filters keep opaque chrome at 1024, 390 and 320", async ({ page }) => {
    for (const width of [
      DESKTOP_NARROW_WIDTH_IN_PIXELS,
      PHONE_WIDTH_IN_PIXELS,
      NARROW_WIDTH_IN_PIXELS,
    ]) {
      await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width });
      await page.goto("/catalogo.html");
      await page.waitForLoadState("networkidle");
      const chrome = await page.evaluate(catalogFilterChrome);
      expect(chrome.ok).toBe(true);
      expect(chrome.sticky).toBe(true);
      expect(chrome.opaque).toBe(true);
      expect(chrome.borderWidth).toBeGreaterThan(0);
      expect(chrome.boxShadow).not.toBe("none");
    }
  });
});

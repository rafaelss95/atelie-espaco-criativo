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
const HTTP_OK_STATUS = 200;
const SCROLL_SETTLE_MS = 200;
const SCROLL_PROBE_MAX_IN_PIXELS = 1200;
const FOOTER_VIEWPORT_WIDTH_TOLERANCE_IN_PIXELS = 2;
const FOOTER_VIEWPORT_EDGE_TOLERANCE_IN_PIXELS = 2;
const HEADER_CLEARANCE_TOLERANCE_IN_PIXELS = 2;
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
const FOOTER_MOBILE_BRAND_NAME_LINE_HEIGHT_IN_PIXELS = 12.1;
const FOOTER_BRAND_NAME_LINE_HEIGHT_TOLERANCE_IN_PIXELS = 1;
const FOOTER_HEIGHT_TOLERANCE_IN_PIXELS = 1;
const NARROW_VIEWPORT_BASELINE_FOOTER_HEIGHT_IN_PIXELS = 166.48;
const PHONE_VIEWPORT_BASELINE_FOOTER_HEIGHT_IN_PIXELS = 101;
const DESKTOP_VIEWPORT_BASELINE_FOOTER_HEIGHT_IN_PIXELS = 82.19;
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
const SHOPEE_BASELINE_TOLERANCE_IN_PIXELS = 2;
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
const CART_ICON_BUTTON_MIN_HIT_IN_PIXELS = 44;
const CART_LAYOUT_TOLERANCE_IN_PIXELS = 1;
const CART_SEND_BORDER_RADIUS_MAX_IN_PIXELS = 0.5;
const FOOTER_ROW_CENTER_TOLERANCE_IN_PIXELS = 4;
const CATALOG_PRODUCT_ART_COUNT = 18;
const HEADER_ICON_BUTTON_MATCH_TOLERANCE_IN_PIXELS = 1;
const HEADER_HANDLE_MIN_HIT_IN_PIXELS = 44;
const PERSONALIZATION_ART_WAIT_MS = 400;
const PERSONALIZATION_LABEL_BOUNDS_TOLERANCE_IN_PIXELS = 1;
const PERSONALIZATION_PREVIEW_ARTIFACT_DIR = "/opt/cursor/artifacts";
const VISUAL_BATCH_ARTIFACT_DIR = "/opt/cursor/artifacts";
const PERSONALIZATION_PREVIEW_LONG_NAME = "Ana Beatriz Conceição Silva";
const PERSONALIZATION_PREVIEW_AGE_VALUE = "3";
const PERSONALIZATION_PREVIEW_MAX_NAME_LINES = 2;
const PERSONALIZATION_PREVIEW_THEME_HERO_VALUE = "Herói";
const PERSONALIZATION_PREVIEW_THEME_PRINCESS_VALUE = "Princesa";
const PERSONALIZATION_PREVIEW_THEME_SAFARI_VALUE = "Safari";
const PERSONALIZATION_PREVIEW_THEME_BALLERINA_VALUE = "Bailarina";
const PERSONALIZATION_PREVIEW_THEME_VALUES = [
  PERSONALIZATION_PREVIEW_THEME_PRINCESS_VALUE,
  PERSONALIZATION_PREVIEW_THEME_SAFARI_VALUE,
  "Dinossauro",
  "Unicórnio",
  PERSONALIZATION_PREVIEW_THEME_HERO_VALUE,
  PERSONALIZATION_PREVIEW_THEME_BALLERINA_VALUE,
];
const TO_TOP_MIN_RIGHT_RATIO = 0.7;
const WHATSAPP_LEFT_MAX_VIEWPORT_RATIO = 0.35;
function catalogGridArtReady(expectedCount) {
  const images = [...document.querySelectorAll(".products-grid img.product-art")];
  return (
    images.length === expectedCount &&
    images.every((image) => {
      if (!image.complete) {
        return false;
      }
      if (image.naturalWidth > 0) {
        return true;
      }
      return image.currentSrc.includes(".svg");
    })
  );
}

async function waitForCatalogGridArt(page, expectedCount) {
  const grid = page.locator("[data-part='products']");
  await grid.scrollIntoViewIfNeeded();
  const images = page.locator("[data-part='products'] img");
  const imageCount = await images.count();
  for (let index = 0; index < imageCount; index += 1) {
    await images.nth(index).scrollIntoViewIfNeeded();
  }
  await page.waitForFunction(catalogGridArtReady, expectedCount);
}

function personalizationSvgPathMetrics() {
  const svg = document.querySelector("svg.product-art-live");
  if (!svg) {
    return { hasMark: false, ok: false, undefinedPath: false };
  }
  const undefinedPath = [...svg.querySelectorAll("path[d]")].some(
    (path) => path.getAttribute("d") === "undefined",
  );
  const mark = svg.querySelector(".art-theme-mark");
  const plate = svg.querySelector(".art-on-piece");
  const plateHidden = plate?.hasAttribute("hidden") ?? false;
  return {
    hasMark: Boolean(mark && mark.getAttribute("display") !== "none"),
    ok: true,
    plateHidden,
    undefinedPath,
  };
}

function personalizationLabelBoundsMetrics(toleranceInPixels) {
  const svg = document.querySelector("svg.product-art-live");
  const card = svg?.querySelector(".art-label-card");
  const name = svg?.querySelector(".art-name");
  if (!svg || !card || !name) {
    return { inside: false, lineCount: 0, ok: false, theme: "" };
  }
  const cardBox = card.getBBox();
  const nameBox = name.getBBox();
  const inside =
    nameBox.x >= cardBox.x - toleranceInPixels &&
    nameBox.y >= cardBox.y - toleranceInPixels &&
    nameBox.x + nameBox.width <= cardBox.x + cardBox.width + toleranceInPixels &&
    nameBox.y + nameBox.height <= cardBox.y + cardBox.height + toleranceInPixels;
  const lineCount = name.querySelectorAll("tspan").length || SINGLE_LINE_RECT_COUNT;
  return {
    inside,
    lineCount,
    ok: true,
    theme:
      svg.getAttribute("data-personalization-theme") ||
      document.querySelector(".product-stage")?.dataset.personalizationTheme ||
      "",
  };
}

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

function brandLockupTextMetrics(textWidthToleranceInPixels) {
  function fits(selector) {
    const node = document.querySelector(selector);
    if (!node) {
      return { fits: false, text: "" };
    }
    const style = getComputedStyle(node);
    if (style.display === "none" || style.visibility === "hidden") {
      return { fits: false, text: "" };
    }
    return {
      fits: node.scrollWidth <= node.clientWidth + textWidthToleranceInPixels,
      text: (node.textContent || "").trim(),
    };
  }
  const headerName = fits(".header .brand-name");
  const headerHandle = fits(".header .brand-handle");
  const footerName = fits(".footer .brand-name");
  const footerHandle = fits(".footer .brand-handle");
  const footerHandleBox = document.querySelector(".footer .brand-handle")?.getBoundingClientRect();
  return {
    footerHandleFits: footerHandle.fits,
    footerHandleWidth: footerHandleBox?.width ?? 0,
    footerNameFits: footerName.fits,
    headerHandleFits: headerHandle.fits,
    headerNameFits: headerName.fits,
    headerNameText: headerName.text,
    ok: true,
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

function shopeeSealIconLabelBaseline(toleranceInPixels) {
  const link = document.querySelector(".shopee-seal");
  const icon = link?.querySelector(".icon-label-link__icon svg, .shopee-mark");
  const label = link?.querySelector(".icon-label-link__label");
  if (!link || !icon || !label) {
    return { ok: false };
  }
  const iconRect = icon.getBoundingClientRect();
  const labelRect = label.getBoundingClientRect();
  return {
    ok: Math.abs(iconRect.bottom - labelRect.bottom) <= toleranceInPixels,
  };
}

function catalogFilterBarSurfaceMatch() {
  const bar = document.querySelector(".products-section .filter-bar");
  if (!bar) {
    return { ok: false };
  }
  const probe = document.createElement("div");
  probe.style.background = "var(--color-surface)";
  probe.style.position = "absolute";
  probe.style.left = "-62.4375rem";
  document.body.appendChild(probe);
  const expected = getComputedStyle(probe).backgroundColor;
  probe.remove();
  const actual = getComputedStyle(bar).backgroundColor;
  return { actual, expected, ok: actual === expected };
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
  const tagline = document.querySelector(".footer-tagline-line");
  const legalLine = document.querySelector(".footer-legal-line");
  if (!footer || !tagline || !legalLine) {
    return null;
  }
  const footerRect = footer.getBoundingClientRect();
  const taglineRect = tagline.getBoundingClientRect();
  const legalRect = legalLine.getBoundingClientRect();
  const viewportWidth = document.documentElement.clientWidth;
  return {
    copyrightVisible:
      legalRect.height > 0 && legalLine.textContent.includes("Envio para todo o Brasil"),
    footerLeft: footerRect.left,
    footerWidth: footerRect.width,
    sloganVisible:
      taglineRect.height > 0 &&
      tagline.textContent.includes("Transformamos festas em memórias inesquecíveis"),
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
  const link = document.querySelector('[data-part="composer-send"]');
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

function floatControlPointerCursors() {
  const interactivePointerCursor = "pointer";
  const nodes = [];
  const toTop = document.querySelector("[data-part='to-top']");
  if (toTop) {
    nodes.push(toTop);
  }
  const whatsapp = document.querySelector(".float-navigation .whatsapp-float");
  if (whatsapp) {
    nodes.push(whatsapp);
  } else {
    const bodyWhatsapp = document.querySelector("body > .whatsapp-float");
    if (bodyWhatsapp) {
      nodes.push(bodyWhatsapp);
    }
  }
  const catalogLink = document.querySelector(".float-catalog-call-to-action");
  if (catalogLink) {
    nodes.push(catalogLink);
  }
  const cartEdge = document.querySelector("[data-part='cart-edge']");
  if (cartEdge) {
    nodes.push(cartEdge);
  }
  const visible = nodes.filter((node) => {
    if (node.hidden) {
      return false;
    }
    const style = getComputedStyle(node);
    return style.display !== "none" && style.visibility !== "hidden";
  });
  for (const node of visible) {
    if (getComputedStyle(node).cursor !== interactivePointerCursor) {
      return {
        cursor: getComputedStyle(node).cursor,
        ok: false,
      };
    }
  }
  return {
    checked: visible.length,
    ok: true,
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

function cartFieldControlGeometryMatches(first, second, toleranceInPixels) {
  return (
    Math.abs(first.x - second.x) <= toleranceInPixels &&
    Math.abs(first.width - second.width) <= toleranceInPixels &&
    Math.abs(first.height - second.height) <= toleranceInPixels
  );
}

function catalogProductArtMetrics(expectedCount) {
  const images = [...document.querySelectorAll(".products-grid img.product-art")];
  if (images.length !== expectedCount) {
    return { ok: false };
  }
  const broken = images.find((image) => image.naturalWidth <= 0);
  return {
    allLoaded: !broken,
    ok: true,
  };
}

function catalogGridCardsLayOutFlat(visibleMinimumInPixels) {
  const cards = [...document.querySelectorAll(".products-grid .product-card")];
  const boxes = cards.map((card) => card.getBoundingClientRect());
  for (let left = 0; left < boxes.length; left += 1) {
    for (let right = left + 1; right < boxes.length; right += 1) {
      const overlapWidth =
        Math.min(boxes[left].right, boxes[right].right) -
        Math.max(boxes[left].left, boxes[right].left);
      const overlapHeight =
        Math.min(boxes[left].bottom, boxes[right].bottom) -
        Math.max(boxes[left].top, boxes[right].top);
      if (overlapWidth > visibleMinimumInPixels && overlapHeight > visibleMinimumInPixels) {
        return { ok: false };
      }
    }
  }
  return {
    count: cards.length,
    ok: true,
  };
}

function headerCartMatchesMenuMetrics(toleranceInPixels) {
  const menu = document.querySelector(".header .menu-toggle");
  const cart = document.querySelector(".header .cart-toggle");
  const menuBar = menu?.querySelector("span");
  const cartIcon = cart?.querySelector(".cart-icon svg");
  if (!menu || !cart || !menuBar || !cartIcon) {
    return { ok: false };
  }
  const menuRect = menu.getBoundingClientRect();
  const cartRect = cart.getBoundingClientRect();
  const menuIconColor = getComputedStyle(menuBar).backgroundColor;
  const cartIconColor = getComputedStyle(cartIcon).color;
  return {
    iconColorMatches: menuIconColor === cartIconColor,
    ok: true,
    sizeMatches:
      Math.abs(menuRect.width - cartRect.width) <= toleranceInPixels &&
      Math.abs(menuRect.height - cartRect.height) <= toleranceInPixels,
  };
}

function cartDrawerLayoutMetrics(options) {
  const toleranceInPixels = options.toleranceInPixels;
  const minIconHitInPixels = options.minIconHitInPixels;
  const sendRadiusMaxInPixels = options.sendRadiusMaxInPixels;
  const dialog = document.querySelector('[role="dialog"].cart-dialog');
  if (!dialog) {
    return { ok: false };
  }
  const dialogRect = dialog.getBoundingClientRect();
  const dialogStyle = getComputedStyle(dialog);
  const paddingInlineInPixels = Number.parseFloat(dialogStyle.paddingLeft);
  const title = dialog.querySelector(".cart-head h2");
  const closeButton = dialog.querySelector("[data-part='cart-close']");
  const footBody = dialog.querySelector(".cart-foot-body");
  const couponRow = footBody?.querySelector('[data-field-action="coupon"]');
  const cepRow = footBody?.querySelector('[data-field-action="cep"]');
  const totalRow = footBody?.querySelector(".cart-total");
  const sendButton = dialog.querySelector("[data-part='cart-send']");
  if (!title || !closeButton || !footBody || !couponRow || !cepRow || !sendButton) {
    return { ok: false };
  }
  const titleRect = title.getBoundingClientRect();
  const closeRect = closeButton.getBoundingClientRect();
  const couponInput = couponRow.querySelector("input");
  const cepInput = cepRow.querySelector("input");
  const couponButton = couponRow.querySelector(".button");
  const cepButton = cepRow.querySelector(".button");
  if (!couponInput || !cepInput || !couponButton || !cepButton) {
    return { ok: false };
  }
  const couponInputRect = couponInput.getBoundingClientRect();
  const cepInputRect = cepInput.getBoundingClientRect();
  const couponButtonRect = couponButton.getBoundingClientRect();
  const cepButtonRect = cepButton.getBoundingClientRect();
  const footBodyRect = footBody.getBoundingClientRect();
  const footBodyStyle = getComputedStyle(footBody);
  const footContentRight = footBodyRect.right - Number.parseFloat(footBodyStyle.paddingRight);
  const contentLeft = dialogRect.left + paddingInlineInPixels;
  const inputsMatch = cartFieldControlGeometryMatches(
    couponInputRect,
    cepInputRect,
    toleranceInPixels,
  );
  const buttonsMatch = cartFieldControlGeometryMatches(
    couponButtonRect,
    cepButtonRect,
    toleranceInPixels,
  );
  const rowLeftAligned =
    Math.abs(couponInputRect.left - titleRect.left) <= toleranceInPixels &&
    Math.abs(couponInputRect.left - contentLeft) <= toleranceInPixels;
  const rowRightAligned = Math.abs(couponButtonRect.right - footContentRight) <= toleranceInPixels;
  let isTotalAligned = true;
  if (totalRow && !totalRow.hidden) {
    const totalRect = totalRow.getBoundingClientRect();
    isTotalAligned =
      Math.abs(totalRect.left - titleRect.left) <= toleranceInPixels &&
      Math.abs(totalRect.right - footContentRight) <= toleranceInPixels;
  }
  const sendRect = sendButton.getBoundingClientRect();
  const sendStyle = getComputedStyle(sendButton);
  const isSendFullBleed =
    Math.abs(sendRect.width - dialogRect.width) <= toleranceInPixels &&
    Math.abs(sendRect.left - dialogRect.left) <= toleranceInPixels;
  const isSendFlat =
    Number.parseFloat(sendStyle.borderBottomLeftRadius) <= sendRadiusMaxInPixels &&
    Number.parseFloat(sendStyle.borderBottomRightRadius) <= sendRadiusMaxInPixels &&
    Number.parseFloat(sendStyle.borderTopLeftRadius) <= sendRadiusMaxInPixels &&
    Number.parseFloat(sendStyle.borderTopRightRadius) <= sendRadiusMaxInPixels;
  let maxRight = dialogRect.left;
  for (const node of dialog.querySelectorAll("*")) {
    const box = node.getBoundingClientRect();
    if (box.width > 0) {
      maxRight = Math.max(maxRight, box.right);
    }
  }
  const overflowInPixels = maxRight - dialogRect.right;
  const headCenter = titleRect.top + titleRect.height / CENTER_DIVISOR;
  const closeCenter = closeRect.top + closeRect.height / CENTER_DIVISOR;
  return {
    buttonsMatch,
    closeHitOk: closeRect.width >= minIconHitInPixels && closeRect.height >= minIconHitInPixels,
    closeVerticallyAligned:
      Math.abs(headCenter - closeCenter) <=
      toleranceInPixels + HEADER_CLEARANCE_TOLERANCE_IN_PIXELS,
    inputsMatch,
    isSendFlat,
    isSendFullBleed,
    isTotalAligned,
    ok: true,
    rowLeftAligned,
    rowRightAligned,
    withinHorizontalBounds: overflowInPixels <= toleranceInPixels,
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

function headerMobileHandleLayout(options) {
  const minHitInPixels = options.minHitInPixels;
  const toleranceInPixels = options.toleranceInPixels;
  const handle = document.querySelector(".header .brand-handle");
  const name = document.querySelector(".header .brand-name");
  if (!handle || !name) {
    return { ok: false };
  }
  const handleStyle = getComputedStyle(handle);
  if (handleStyle.display === "none" || handleStyle.visibility === "hidden" || handle.hidden) {
    return { ok: false, visible: false };
  }
  const handleRect = handle.getBoundingClientRect();
  const nameRect = name.getBoundingClientRect();
  if (
    handleRect.width < VISIBLE_BOX_MINIMUM_IN_PIXELS ||
    handleRect.height < VISIBLE_BOX_MINIMUM_IN_PIXELS
  ) {
    return { ok: false, visible: false };
  }
  const hitHeightOk = handleRect.height >= minHitInPixels;
  const hitWidthOk = handleRect.width >= minHitInPixels;
  return {
    belowName: handleRect.top >= nameRect.bottom - toleranceInPixels,
    hitOk: hitHeightOk && hitWidthOk,
    leftAligned: Math.abs(handleRect.left - nameRect.left) <= toleranceInPixels,
    ok: true,
    visible: true,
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

function footerSingleRowMetrics(options) {
  const rowCenterToleranceInPixels = options.rowCenterToleranceInPixels;
  const layoutToleranceInPixels = options.layoutToleranceInPixels;
  const rowCenterDivisor = options.rowCenterDivisor;
  const footer = document.querySelector(".footer");
  const region = document.querySelector("[data-region='footer']");
  const message = document.querySelector(".footer .footer-message");
  const tagline = document.querySelector(".footer-tagline-line");
  const legalLine = document.querySelector(".footer-legal-line");
  const lockup = document.querySelector(".footer .brand-lockup");
  if (
    !footer?.hasAttribute("data-in") ||
    !region ||
    !message ||
    !tagline ||
    !legalLine ||
    !lockup
  ) {
    return { ok: false };
  }
  const lockupRect = lockup.getBoundingClientRect();
  const messageRect = message.getBoundingClientRect();
  const lockupCenter = lockupRect.top + lockupRect.height / rowCenterDivisor;
  const messageCenter = messageRect.top + messageRect.height / rowCenterDivisor;
  const rowAligned = Math.abs(lockupCenter - messageCenter) <= rowCenterToleranceInPixels;
  const taglineRect = tagline.getBoundingClientRect();
  const legalRect = legalLine.getBoundingClientRect();
  const messageHasTwoLines =
    legalRect.top >= taglineRect.bottom - layoutToleranceInPixels &&
    taglineRect.height > 0 &&
    legalRect.height > 0;
  const messageBesideLockup = messageRect.left >= lockupRect.right - layoutToleranceInPixels;
  const footerRect = footer.getBoundingClientRect();
  let maxRight = footerRect.left;
  for (const node of footer.querySelectorAll("*")) {
    const box = node.getBoundingClientRect();
    if (box.width > 0) {
      maxRight = Math.max(maxRight, box.right);
    }
  }
  const overflowInPixels = maxRight - footerRect.right;
  const regionRect = region.getBoundingClientRect();
  const singleHorizontalRow =
    regionRect.height <= Math.max(lockupRect.height, messageRect.height) + layoutToleranceInPixels;
  const messageStacked =
    messageRect.top >= lockupRect.bottom - layoutToleranceInPixels &&
    messageRect.left <= lockupRect.left + layoutToleranceInPixels;
  const messageTextRightAligned =
    getComputedStyle(message).textAlign === "right" &&
    Math.abs(taglineRect.right - messageRect.right) <= layoutToleranceInPixels &&
    Math.abs(legalRect.right - messageRect.right) <= layoutToleranceInPixels;
  const messageAtRegionRightEdge =
    Math.abs(messageRect.right - regionRect.right) <= layoutToleranceInPixels;
  const lockupAtRegionLeftEdge =
    Math.abs(lockupRect.left - regionRect.left) <= layoutToleranceInPixels;
  const instagramLinks = [...footer.querySelectorAll("a[href*='instagram']")];
  const onlyInstagramLinkIsLockupHandle =
    instagramLinks.length === 1 &&
    lockup.contains(instagramLinks[0]) &&
    instagramLinks[0].textContent.trim().startsWith("@");
  const footerSocialIconButtonsAbsent =
    footer.querySelectorAll(".footer-social, .footer-social a, a.instagram-social-link").length ===
    0;
  const storeName = document.querySelector(".footer-store-name");
  let isStoreNameIntact = false;
  if (storeName) {
    const storeRect = storeName.getBoundingClientRect();
    const storeStyle = getComputedStyle(storeName);
    const lineHeight = parseFloat(storeStyle.lineHeight) || storeRect.height;
    isStoreNameIntact = storeRect.height <= lineHeight + layoutToleranceInPixels;
  }
  return {
    footerSocialIconButtonsAbsent,
    isStoreNameIntact,
    lockupAtRegionLeftEdge,
    messageAtRegionRightEdge,
    messageBesideLockup,
    messageHasTwoLines,
    messageStacked,
    messageTextRightAligned,
    ok: true,
    onlyInstagramLinkIsLockupHandle,
    rowAligned,
    singleHorizontalRow,
    withinHorizontalBounds: overflowInPixels <= layoutToleranceInPixels,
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

async function ensureLightTheme(page) {
  const toggle = page.getByRole("switch", { name: /Modo/ });
  if ((await toggle.getAttribute("aria-label")) === "Modo escuro") {
    await toggle.click();
  }
}

async function readStickerTone10(page, locator) {
  return locator.evaluate((button) => {
    const graphic = button.querySelector(".sticker-graphic");
    if (!graphic) {
      return "";
    }
    return getComputedStyle(graphic).getPropertyValue("--sticker-tone-10").trim();
  });
}

async function paletteGraphicIncludesFill(page, locator, hex) {
  return locator.evaluate((button, expected) => {
    const markup = button.querySelector(".sticker-graphic")?.innerHTML.toLowerCase() || "";
    return markup.includes(String(expected).toLowerCase());
  }, hex);
}

const AZUL_STICKER_TILE_BAKED_FILL = "#4d92d6";
const DOURADO_STICKER_TILE_BAKED_FILL = "#d6b44d";
const LILAS_STICKER_TILE_BAKED_FILL = "#9d4dd6";

async function readStageStickerTone10(page, index) {
  return page
    .locator("[data-part='composer-stage'] [role='group'] .sticker-graphic")
    .nth(index)
    .evaluate((graphic) => getComputedStyle(graphic).getPropertyValue("--sticker-tone-10").trim());
}

async function composerStickerLabelContrasts(page) {
  return page.evaluate(() => {
    const read = (selector) => {
      const node = document.querySelector(selector);
      if (!node) {
        return null;
      }
      const textNode = node.matches("[data-kind='text']") ? node : node.querySelector("span");
      if (!textNode) {
        return null;
      }
      return {
        background: getComputedStyle(node).backgroundColor,
        color: getComputedStyle(textNode).color,
      };
    };
    return {
      label: read('[data-block="stickers"] .sticker:not([data-kind="text"])'),
      text: read('[data-block="stickers"] .sticker[data-kind="text"]'),
    };
  });
}

async function personalizationPreviewStageScreenshot(page, filePath) {
  const stage = page.getByRole("group", { name: /Prévia do kit/i });
  await stage.scrollIntoViewIfNeeded();
  await stage.screenshot({ path: filePath });
}

const copyNameLabelPattern = /Nome/i;

async function fillPersonalizationPreviewExample(page) {
  await page
    .getByRole("textbox", { name: copyNameLabelPattern })
    .fill(PERSONALIZATION_PREVIEW_LONG_NAME);
  await page.getByLabel(/Idade/i).fill(PERSONALIZATION_PREVIEW_AGE_VALUE);
  await page.getByRole("radio", { name: PERSONALIZATION_PREVIEW_THEME_PRINCESS_VALUE }).click();
  await page.waitForTimeout(PERSONALIZATION_ART_WAIT_MS);
}

async function assertPersonalizationThemeLoop(page, themeValues) {
  let previousTheme = "";
  for (const themeValue of themeValues) {
    await page.getByRole("radio", { name: themeValue }).click();
    await page.waitForTimeout(PERSONALIZATION_ART_WAIT_MS);
    const pathMetrics = await page.evaluate(personalizationSvgPathMetrics);
    expect(pathMetrics.ok).toBe(true);
    expect(pathMetrics.undefinedPath).toBe(false);
    expect(pathMetrics.hasMark).toBe(true);
    const metrics = await page.evaluate(
      personalizationLabelBoundsMetrics,
      PERSONALIZATION_LABEL_BOUNDS_TOLERANCE_IN_PIXELS,
    );
    expect(metrics.ok).toBe(true);
    expect(metrics.inside).toBe(true);
    expect(metrics.lineCount).toBeLessThanOrEqual(PERSONALIZATION_PREVIEW_MAX_NAME_LINES);
    expect(metrics.theme).toBeTruthy();
    if (previousTheme) {
      expect(metrics.theme).not.toBe(previousTheme);
    }
    previousTheme = metrics.theme;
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
  test("footer keeps lockup left and message right without Instagram icon at 320, 390 and 1280", async ({
    page,
  }) => {
    for (const width of [NARROW_WIDTH_IN_PIXELS, PHONE_WIDTH_IN_PIXELS, DESKTOP_WIDTH_IN_PIXELS]) {
      await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width });
      await page.goto("/");
      await scrollMainToBottom(page);
      const layout = await page.evaluate(footerSingleRowMetrics, {
        layoutToleranceInPixels: FOOTER_VIEWPORT_EDGE_TOLERANCE_IN_PIXELS,
        rowCenterDivisor: CENTER_DIVISOR,
        rowCenterToleranceInPixels: FOOTER_ROW_CENTER_TOLERANCE_IN_PIXELS,
      });
      expect(layout.ok).toBe(true);
      expect(layout.messageHasTwoLines).toBe(true);
      expect(layout.withinHorizontalBounds).toBe(true);
      expect(layout.footerSocialIconButtonsAbsent).toBe(true);
      expect(layout.onlyInstagramLinkIsLockupHandle).toBe(true);
      expect(layout.lockupAtRegionLeftEdge).toBe(true);
      if (width <= PHONE_WIDTH_IN_PIXELS) {
        expect(layout.messageStacked).toBe(true);
        expect(layout.isStoreNameIntact).toBe(true);
      } else {
        expect(layout.rowAligned).toBe(true);
        expect(layout.singleHorizontalRow).toBe(true);
        expect(layout.messageBesideLockup).toBe(true);
        expect(layout.messageTextRightAligned).toBe(true);
        expect(layout.messageAtRegionRightEdge).toBe(true);
      }
    }
  });
  test("footer brand name keeps line-height 1.1 and baseline footer height at 320, 390 and 1280", async ({
    page,
  }) => {
    const cases = [
      {
        expectedHeightInPixels: NARROW_VIEWPORT_BASELINE_FOOTER_HEIGHT_IN_PIXELS,
        expectedLineHeightInPixels: FOOTER_MOBILE_BRAND_NAME_LINE_HEIGHT_IN_PIXELS,
        height: PHONE_HEIGHT_IN_PIXELS,
        width: NARROW_WIDTH_IN_PIXELS,
      },
      {
        expectedHeightInPixels: PHONE_VIEWPORT_BASELINE_FOOTER_HEIGHT_IN_PIXELS,
        expectedLineHeightInPixels: FOOTER_MOBILE_BRAND_NAME_LINE_HEIGHT_IN_PIXELS,
        height: PHONE_HEIGHT_IN_PIXELS,
        width: PHONE_WIDTH_IN_PIXELS,
      },
      {
        expectedHeightInPixels: DESKTOP_VIEWPORT_BASELINE_FOOTER_HEIGHT_IN_PIXELS,
        expectedLineHeightInPixels: FOOTER_BRAND_NAME_LINE_HEIGHT_IN_PIXELS,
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
        expectedLineHeightInPixels: viewport.expectedLineHeightInPixels,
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
  test("footer social Instagram link has no tooltip host @visual-fixes", async ({ page }) => {
    await page.goto("/");
    await scrollMainToBottom(page);
    const instagramLink = page
      .getByRole("navigation", { name: /Redes/i })
      .getByRole("link")
      .first();
    await expect(instagramLink).not.toHaveAttribute("data-tip");
  });
  test("header and footer brand lines stay unclipped at 390 and 1280 @visual-fixes", async ({
    page,
  }) => {
    for (const width of [PHONE_WIDTH_IN_PIXELS, DESKTOP_WIDTH_IN_PIXELS]) {
      const height =
        width === PHONE_WIDTH_IN_PIXELS ? PHONE_HEIGHT_IN_PIXELS : DESKTOP_HEIGHT_IN_PIXELS;
      await page.setViewportSize({ height, width });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      if (width === DESKTOP_WIDTH_IN_PIXELS) {
        await scrollMainToBottom(page);
      }
      const metrics = await page.evaluate(brandLockupTextMetrics, TEXT_WIDTH_TOLERANCE_IN_PIXELS);
      expect(metrics.ok).toBe(true);
      expect(metrics.headerNameFits).toBe(true);
      expect(metrics.headerHandleFits).toBe(true);
      expect(metrics.headerNameText).toBe("Ateliê Espaço Criativo");
      expect(metrics.footerNameFits).toBe(true);
      expect(metrics.footerHandleFits).toBe(true);
      expect(metrics.footerHandleWidth).toBeGreaterThan(VISIBLE_BOX_MINIMUM_IN_PIXELS);
    }
  });
  test("product spec labels keep a space after the colon", async ({ page }) => {
    await page.goto("/produtos/cofrinho.html");
    const labelsSpaced = await page.evaluate(productSpecLabelsSpaced, MIN_PRODUCT_SPEC_ITEMS);
    expect(labelsSpaced).toBe(true);
  });
  test("catalog art and sticky filters stay below the fixed header when scrolled", async ({
    page,
  }, testCaseMetadata) => {
    test.skip(!testCaseMetadata.project.name.startsWith("desktop"), "desktop layout");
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
  }, testCaseMetadata) => {
    test.skip(!testCaseMetadata.project.name.endsWith("-dark"), "dark theme");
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
      const footer = page.locator("[data-region='footer']");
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
  }, testCaseMetadata) => {
    test.skip(!testCaseMetadata.project.name.startsWith("desktop"), "desktop layout");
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
  test("floating controls use a pointer cursor at 390 and 1280 @visual-fixes", async ({ page }) => {
    const cases = [
      { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
      { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
    ];
    for (const viewport of cases) {
      await page.setViewportSize(viewport);
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await page
        .getByRole("heading", { name: "Tudo o que você precisa saber antes de pedir" })
        .scrollIntoViewIfNeeded();
      await expect(page.getByRole("button", { name: "Voltar ao topo" })).toBeVisible();
      const metrics = await page.evaluate(floatControlPointerCursors);
      expect(metrics.ok).toBe(true);
      expect(metrics.checked).toBeGreaterThan(0);
    }
  });
  test("cart-edge sits on the right center on desktop and stays hidden on mobile", async ({
    page,
  }, testCaseMetadata) => {
    const desktop = testCaseMetadata.project.name.startsWith("desktop");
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
  }, testCaseMetadata) => {
    test.skip(!testCaseMetadata.project.name.endsWith("-dark"), "dark theme");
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
  test("dark theme cart panel keeps readable contrast", async ({ page }, testCaseMetadata) => {
    test.skip(!testCaseMetadata.project.name.endsWith("-dark"), "dark theme");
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
  test("at 1024, 390 and 320 header controls follow baseline left-to-right order with Shopee after the theme switch", async ({
    page,
  }) => {
    const selectorList = [
      ".header .brand-badge",
      ".header .menu-toggle",
      ".header .theme-toggle",
      ".header .cart-toggle",
      ".header .shopee-seal",
      ".header [data-slot='desktop-order']",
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
  test("at 320 and 390 the Instagram handle sits below the store name with a full tap target", async ({
    page,
  }) => {
    for (const width of [NARROW_WIDTH_IN_PIXELS, PHONE_WIDTH_IN_PIXELS]) {
      await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      const layout = await page.evaluate(headerMobileHandleLayout, {
        minHitInPixels: HEADER_HANDLE_MIN_HIT_IN_PIXELS,
        toleranceInPixels: TEXT_WIDTH_TOLERANCE_IN_PIXELS,
      });
      expect(layout.ok).toBe(true);
      expect(layout.visible).toBe(true);
      expect(layout.belowName).toBe(true);
      expect(layout.leftAligned).toBe(true);
      expect(layout.hitOk).toBe(true);
    }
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
  test("header and footer brand links return home from catalog and product @brand-home", async ({
    page,
  }) => {
    await page.goto("/catalogo.html");
    await page.waitForLoadState("networkidle");
    await page
      .getByRole("banner")
      .getByRole("link", { name: "Ateliê Espaço Criativo, início" })
      .click();
    await expect(page).toHaveURL(/\/(\?.*)?$/);
    await page.goto("/produtos/cofrinho.html");
    await page.waitForLoadState("networkidle");
    await scrollMainToBottom(page);
    const footerBrand = page
      .locator("[data-region='footer']")
      .getByRole("link", { name: "Ateliê Espaço Criativo, início" });
    await expect(footerBrand).toBeVisible();
    await footerBrand.click();
    await expect(page).toHaveURL(/\/(\?.*)?$/);
  });
  test("desktop back-to-top keeps the arrow and reveals Topo on hover and click @to-top-desktop", async ({
    page,
  }, testCase) => {
    test.skip(testCase.project.name !== "desktop-light", "desktop viewport");
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await page.locator("main").click();
    await page.mouse.wheel(0, SCROLL_PROBE_MAX_IN_PIXELS);
    const toTop = page.getByRole("button", { name: "Voltar ao topo" });
    await expect(toTop).toBeVisible();
    const icon = toTop.locator("svg");
    await expect(icon).toBeVisible();
    await toTop.hover();
    await expect(toTop.getByText("Topo", { exact: true })).toBeVisible();
    const iconVisibleOnHover = await icon.evaluate((node) => {
      const style = getComputedStyle(node);
      const box = node.getBoundingClientRect();
      return (
        style.opacity !== "0" && style.visibility !== "hidden" && box.width > 0 && box.height > 0
      );
    });
    expect(iconVisibleOnHover).toBe(true);
    await toTop.click();
    await expect(toTop.getByText("Topo", { exact: true })).toBeVisible();
    const iconVisibleAfterClick = await icon.evaluate((node) => {
      const style = getComputedStyle(node);
      const box = node.getBoundingClientRect();
      return (
        style.opacity !== "0" && style.visibility !== "hidden" && box.width > 0 && box.height > 0
      );
    });
    expect(iconVisibleAfterClick).toBe(true);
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
  test("cart drawer aligns field rows, close control, and full-bleed WhatsApp send at 390 and 1280", async ({
    page,
  }) => {
    for (const viewport of [
      { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
      { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await page.getByRole("button", { exact: true, name: "Carrinho" }).click();
      await expect(page.getByRole("dialog", { name: "Carrinho" })).toBeVisible();
      const layout = await page.evaluate(cartDrawerLayoutMetrics, {
        minIconHitInPixels: CART_ICON_BUTTON_MIN_HIT_IN_PIXELS,
        sendRadiusMaxInPixels: CART_SEND_BORDER_RADIUS_MAX_IN_PIXELS,
        toleranceInPixels: CART_LAYOUT_TOLERANCE_IN_PIXELS,
      });
      expect(layout.ok).toBe(true);
      expect(layout.closeHitOk).toBe(true);
      expect(layout.closeVerticallyAligned).toBe(true);
      expect(layout.inputsMatch).toBe(true);
      expect(layout.buttonsMatch).toBe(true);
      expect(layout.rowLeftAligned).toBe(true);
      expect(layout.rowRightAligned).toBe(true);
      expect(layout.isTotalAligned).toBe(true);
      expect(layout.isSendFullBleed).toBe(true);
      expect(layout.isSendFlat).toBe(true);
      expect(layout.withinHorizontalBounds).toBe(true);
      await page.getByRole("button", { name: "Fechar carrinho" }).click();
    }
  });
  test("catalog product cards do not overlap in the grid @catalog-images @visual-fixes", async ({
    page,
  }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/catalogo.html");
    await page.waitForLoadState("networkidle");
    await waitForCatalogGridArt(page, CATALOG_PRODUCT_ART_COUNT);
    const layout = await page.evaluate(catalogGridCardsLayOutFlat, VISIBLE_BOX_MINIMUM_IN_PIXELS);
    expect(layout.ok).toBe(true);
    expect(layout.count).toBe(CATALOG_PRODUCT_ART_COUNT);
  });
  test("cart-edge opens the cart drawer after hover and click @visual-fixes", async ({ page }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.waitForFunction(
      () => document.querySelector("button[data-part='cart-edge']") != null,
    );
    const cartEdge = page.locator("button[data-part='cart-edge']");
    await cartEdge.hover();
    await cartEdge.click();
    const dialog = page.getByRole("dialog", { name: /Carrinho/i });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Fechar carrinho" }).click();
  });
  test("catalog product art loads for every card @catalog-images @visual-fixes", async ({
    page,
  }) => {
    await page.setViewportSize({
      height: PHONE_HEIGHT_IN_PIXELS,
      width: PHONE_WIDTH_IN_PIXELS,
    });
    await page.goto("/catalogo.html");
    await page.waitForLoadState("networkidle");
    await waitForCatalogGridArt(page, CATALOG_PRODUCT_ART_COUNT);
    const metrics = await page.evaluate(catalogProductArtMetrics, CATALOG_PRODUCT_ART_COUNT);
    expect(metrics.ok).toBe(true);
    expect(metrics.allLoaded).toBe(true);
  });
  test("catalog product art resolves from a trailing-slash catalog URL @catalog-images @visual-fixes", async ({
    page,
  }) => {
    const response = await page.goto("/catalogo/");
    expect(response?.status()).toBe(HTTP_OK_STATUS);
    await waitForCatalogGridArt(page, CATALOG_PRODUCT_ART_COUNT);
  });
  test("header cart button matches the menu icon button at 390 @visual-fixes", async ({ page }) => {
    await page.setViewportSize({
      height: PHONE_HEIGHT_IN_PIXELS,
      width: PHONE_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await ensureDarkTheme(page);
    const metrics = await page.evaluate(
      headerCartMatchesMenuMetrics,
      HEADER_ICON_BUTTON_MATCH_TOLERANCE_IN_PIXELS,
    );
    expect(metrics.ok).toBe(true);
    expect(metrics.sizeMatches).toBe(true);
    expect(metrics.iconColorMatches).toBe(true);
  });
  test("product personalization default hides placeholder plate @visual-fixes", async ({
    page,
  }) => {
    const consoleErrors = [];
    page.on("console", (message) => {
      if (message.type() === "error") {
        consoleErrors.push(message.text());
      }
    });
    await page.goto("/produtos/cofrinho.html");
    await page.waitForSelector("svg.product-art-live");
    const metrics = await page.evaluate(personalizationSvgPathMetrics);
    expect(metrics.plateHidden).toBe(true);
    expect(consoleErrors).toEqual([]);
  });
  test("product personalization preview fits long names and reflects each theme @visual-fixes", async ({
    page,
  }) => {
    const consoleErrors = [];
    page.on("console", (message) => {
      if (message.type() === "error") {
        consoleErrors.push(message.text());
      }
    });
    const viewports = [
      {
        height: PHONE_HEIGHT_IN_PIXELS,
        label: PHONE_WIDTH_IN_PIXELS,
        theme: "light",
        width: PHONE_WIDTH_IN_PIXELS,
      },
      {
        height: PHONE_HEIGHT_IN_PIXELS,
        label: PHONE_WIDTH_IN_PIXELS,
        theme: "dark",
        width: PHONE_WIDTH_IN_PIXELS,
      },
      {
        height: DESKTOP_HEIGHT_IN_PIXELS,
        label: DESKTOP_WIDTH_IN_PIXELS,
        theme: "light",
        width: DESKTOP_WIDTH_IN_PIXELS,
      },
      {
        height: DESKTOP_HEIGHT_IN_PIXELS,
        label: DESKTOP_WIDTH_IN_PIXELS,
        theme: "dark",
        width: DESKTOP_WIDTH_IN_PIXELS,
      },
    ];
    for (const viewport of viewports) {
      await page.setViewportSize({
        height: viewport.height,
        width: viewport.width,
      });
      await page.goto("/produtos/cofrinho.html");
      await page.waitForSelector("svg.product-art-live");
      await (viewport.theme === "dark" ? ensureDarkTheme(page) : ensureLightTheme(page));
      await personalizationPreviewStageScreenshot(
        page,
        `${PERSONALIZATION_PREVIEW_ARTIFACT_DIR}/personalization-preview-before-${viewport.label}-${viewport.theme}.png`,
      );
      await fillPersonalizationPreviewExample(page);
      await personalizationPreviewStageScreenshot(
        page,
        `${PERSONALIZATION_PREVIEW_ARTIFACT_DIR}/personalization-preview-after-${viewport.label}-${viewport.theme}.png`,
      );
      await assertPersonalizationThemeLoop(page, PERSONALIZATION_PREVIEW_THEME_VALUES);
      expect(consoleErrors).toEqual([]);
    }
  });
  test("adding a kit from the product page updates cart send @visual-fixes", async ({
    page,
    context,
  }) => {
    await context.addInitScript(() => {
      localStorage.removeItem("atelie-cart");
      sessionStorage.removeItem("atelie-cart-opened");
    });
    await page.goto("/produtos/cofrinho.html");
    await page.waitForLoadState("networkidle");
    const buyButton = page
      .getByRole("main")
      .getByRole("button")
      .filter({ hasText: /WhatsApp/i })
      .first();
    await buyButton.click();
    const cartDialog = page.getByRole("dialog", { name: /Carrinho/i });
    await expect(cartDialog.getByRole("listitem")).toHaveCount(1);
    await expect(cartDialog.getByText(/Total/i).locator("strong")).not.toHaveText(/^R\$\s*0/);
    const send = cartDialog.getByRole("link", { name: /Pedir no WhatsApp/i });
    await expect(send).toHaveAttribute("href", /wa\.me/);
    await expect(send).toHaveAttribute("aria-disabled", "false");
  });
  test("composer primary color dots recolor sticker previews @visual-fixes", async ({ page }) => {
    await page.goto("/");
    const colorRow = page.getByRole("group", { name: /Cor principal/i });
    const pyramidStickerButton = page.getByRole("button", { name: /^Pirâmide$/i }).first();
    const presets = [
      ["Azul", "azul", AZUL_STICKER_TILE_BAKED_FILL],
      ["Dourado", "dourado", DOURADO_STICKER_TILE_BAKED_FILL],
      ["Lilás", "lilas", LILAS_STICKER_TILE_BAKED_FILL],
    ];
    for (const [label, tone, expectedFill] of presets) {
      await colorRow.getByRole("button", { exact: true, name: label }).click();
      const dot = colorRow.getByRole("button", { exact: true, name: label });
      await expect(dot).toHaveAttribute("aria-pressed", "true");
      await expect(pyramidStickerButton).toHaveAttribute("data-sticker-tone", tone);
      await expect
        .poll(async () => paletteGraphicIncludesFill(page, pyramidStickerButton, expectedFill))
        .toBe(true);
    }
    const customGreen = "#2f9d6a";
    await page.waitForFunction(() => typeof window.__ateliePaintComposer === "function");
    await page.evaluate((hex) => {
      const picker = document.querySelector("[data-composer-color]");
      window.__ateliePaintComposer(picker, hex);
    }, customGreen);
    await expect
      .poll(async () => paletteGraphicIncludesFill(page, pyramidStickerButton, "#4dd692"))
      .toBe(true);
  });
  test("composer stickers and stage follow preset and custom primary colors @visual-fixes", async ({
    page,
  }) => {
    const defaultPinkTone = "#e2588a";
    const customGreen = "#316845";
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.waitForFunction(() => typeof window.__ateliePaintComposer === "function");
    await ensureDarkTheme(page);
    const colorRow = page.getByRole("group", { name: /Cor principal/i });
    await colorRow.scrollIntoViewIfNeeded();
    const pyramidPalette = page.getByRole("button", { name: /^Pirâmide$/i }).first();
    const balloonPalette = page.getByRole("button", { name: /^Balão$/i }).first();
    const contrasts = await composerStickerLabelContrasts(page);
    expect(contrastRatio(contrasts.label.color, contrasts.label.background)).toBeGreaterThanOrEqual(
      CONTRAST_RATIO_MINIMUM,
    );
    expect(contrastRatio(contrasts.text.color, contrasts.text.background)).toBeGreaterThanOrEqual(
      CONTRAST_RATIO_MINIMUM,
    );
    await colorRow.getByRole("button", { exact: true, name: "Azul" }).click();
    const blueTone = await readStickerTone10(page, pyramidPalette);
    expect(blueTone.toLowerCase()).not.toBe(defaultPinkTone);
    await page.evaluate((hex) => {
      const picker = document.querySelector("[data-composer-color]");
      window.__ateliePaintComposer(picker, hex);
    }, customGreen);
    await expect
      .poll(async () => pyramidPalette.getAttribute("data-sticker-tone"))
      .toBe(customGreen);
    const customTone = await readStickerTone10(page, pyramidPalette);
    expect(customTone.toLowerCase()).toBe(customGreen);
    await pyramidPalette.click();
    await balloonPalette.click();
    const stageBalloonTone = await readStageStickerTone10(page, 1);
    expect(stageBalloonTone.toLowerCase()).not.toBe(defaultPinkTone);
    const stagePyramidTone = await readStageStickerTone10(page, 0);
    expect(stagePyramidTone.toLowerCase()).toBe(customGreen);
  });
  test("visual batch screenshots for header, home, and catalog @visual-fixes", async ({ page }) => {
    const viewports = [
      {
        height: PHONE_HEIGHT_IN_PIXELS,
        label: PHONE_WIDTH_IN_PIXELS,
        theme: "light",
        width: PHONE_WIDTH_IN_PIXELS,
      },
      {
        height: PHONE_HEIGHT_IN_PIXELS,
        label: PHONE_WIDTH_IN_PIXELS,
        theme: "dark",
        width: PHONE_WIDTH_IN_PIXELS,
      },
      {
        height: DESKTOP_HEIGHT_IN_PIXELS,
        label: DESKTOP_WIDTH_IN_PIXELS,
        theme: "light",
        width: DESKTOP_WIDTH_IN_PIXELS,
      },
      {
        height: DESKTOP_HEIGHT_IN_PIXELS,
        label: DESKTOP_WIDTH_IN_PIXELS,
        theme: "dark",
        width: DESKTOP_WIDTH_IN_PIXELS,
      },
    ];
    for (const viewport of viewports) {
      await page.setViewportSize({
        height: viewport.height,
        width: viewport.width,
      });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await (viewport.theme === "dark" ? ensureDarkTheme(page) : ensureLightTheme(page));
      await page.screenshot({
        path: `${VISUAL_BATCH_ARTIFACT_DIR}/visual-batch-home-after-${viewport.label}-${viewport.theme}.png`,
      });
      await page.goto("/catalogo.html");
      await page.waitForLoadState("networkidle");
      await waitForCatalogGridArt(page, CATALOG_PRODUCT_ART_COUNT);
      await page
        .getByRole("heading", { name: /Cofrinho/i })
        .first()
        .scrollIntoViewIfNeeded();
      await page.screenshot({
        path: `${VISUAL_BATCH_ARTIFACT_DIR}/visual-batch-catalog-after-${viewport.label}-${viewport.theme}.png`,
      });
    }
  });
  test("Shopee seal aligns icon base with label at 390 and 1280 @shopee-align", async ({
    page,
  }) => {
    for (const size of [
      { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
      { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
    ]) {
      await page.setViewportSize(size);
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      const layout = await page.evaluate(
        shopeeSealIconLabelBaseline,
        SHOPEE_BASELINE_TOLERANCE_IN_PIXELS,
      );
      expect(layout.ok).toBe(true);
    }
  });
  test("catalog filter bar uses the surface token in light and dark @filter-surface", async ({
    page,
  }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/catalogo.html");
    await ensureLightTheme(page);
    let match = await page.evaluate(catalogFilterBarSurfaceMatch);
    expect(match.ok).toBe(true);
    await ensureDarkTheme(page);
    match = await page.evaluate(catalogFilterBarSurfaceMatch);
    expect(match.ok).toBe(true);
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

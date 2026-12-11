const {
  RGB_CHANNEL_COUNT,
  RGB_CHANNEL_MAX,
  VISIBLE_BOX_MINIMUM_IN_PIXELS,
  WCAG_CONTRAST_BIAS,
  WCAG_GAMMA_BASE,
  WCAG_GAMMA_BIAS,
  WCAG_GAMMA_EXPONENT,
  WCAG_LINEAR_DIVISOR,
  WCAG_LINEAR_THRESHOLD,
  WCAG_LUMINANCE_BLUE,
  WCAG_LUMINANCE_GREEN,
  WCAG_LUMINANCE_RED,
} = require("#site/tests/helpers/visual-fixes-constants.cjs");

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

function visibleIconMetrics(node) {
  const style = getComputedStyle(node);
  const box = node.getBoundingClientRect();
  return style.opacity !== "0" && style.visibility !== "hidden" && box.width > 0 && box.height > 0;
}

module.exports = {
  brandLockupTextMetrics,
  cartEdgePlacement,
  cartFieldControlGeometryMatches,
  cartPanelContrastSample,
  catalogCardTitleClearsHeader,
  catalogClearsHeaderAfterScroll,
  catalogFilterBarSurfaceMatch,
  catalogFilterIconsAligned,
  catalogGridArtReady,
  catalogGridCardsLayOutFlat,
  catalogProductArtMetrics,
  contrastRatio,
  darkThemeContrastSamples,
  darkThemeToggleSample,
  desktopFloatsProbe,
  floatControlPointerCursors,
  footerHasDataIn,
  footerStoreNameSingleLine,
  footerViewportMetrics,
  luminance,
  mobileFloatHitBrand,
  overlaps,
  parseRgbTriplet,
  personalizationLabelBoundsMetrics,
  personalizationSvgPathMetrics,
  productSpecLabelsSpaced,
  readMainBottomGap,
  readScrollEndSettled,
  shopeeSealIconLabelBaseline,
  toTopLowAfterWheel,
  visibleIconMetrics,
  waitForCatalogGridArt,
};

const {
  CENTER_DIVISOR,
  HEADER_CLEARANCE_TOLERANCE_IN_PIXELS,
  VISIBLE_BOX_MINIMUM_IN_PIXELS,
} = require("#site/tests/helpers/visual-fixes-constants.cjs");
const { cartFieldControlGeometryMatches } = require("#site/tests/helpers/visual-fixes-metrics.cjs");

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
  const postalCodeRow = footBody?.querySelector('[data-field-action="postal-code"]');
  const totalRow = footBody?.querySelector(".cart-total");
  const sendButton = dialog.querySelector("[data-part='cart-send']");
  if (!title || !closeButton || !footBody || !couponRow || !postalCodeRow || !sendButton) {
    return { ok: false };
  }
  const titleRect = title.getBoundingClientRect();
  const closeRect = closeButton.getBoundingClientRect();
  const couponInput = couponRow.querySelector("input");
  const postalCodeInput = postalCodeRow.querySelector("input");
  const couponButton = couponRow.querySelector(".button");
  const postalCodeButton = postalCodeRow.querySelector(".button");
  if (!couponInput || !postalCodeInput || !couponButton || !postalCodeButton) {
    return { ok: false };
  }
  const couponInputRect = couponInput.getBoundingClientRect();
  const postalCodeInputRect = postalCodeInput.getBoundingClientRect();
  const couponButtonRect = couponButton.getBoundingClientRect();
  const postalCodeButtonRect = postalCodeButton.getBoundingClientRect();
  const footBodyRect = footBody.getBoundingClientRect();
  const footBodyStyle = getComputedStyle(footBody);
  const footContentRight = footBodyRect.right - Number.parseFloat(footBodyStyle.paddingRight);
  const contentLeft = dialogRect.left + paddingInlineInPixels;
  const inputsMatch = cartFieldControlGeometryMatches(
    couponInputRect,
    postalCodeInputRect,
    toleranceInPixels,
  );
  const buttonsMatch = cartFieldControlGeometryMatches(
    couponButtonRect,
    postalCodeButtonRect,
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

module.exports = {
  cartDrawerLayoutMetrics,
  catalogFilterChrome,
  endScrollContentMetrics,
  footerBrandNameLayoutMetrics,
  footerSingleRowMetrics,
  headerBrandBadgeRibbonVisible,
  headerCartMatchesMenuMetrics,
  headerControlsBaselineLayout,
  headerHandleBesideName,
  headerMobileHandleLayout,
  headerStoreNameLayout1280,
  mainHorizontalOverflow,
  mobileHeaderNameLineCount,
  narrowHeaderBadgeAndMenu,
  narrowHeaderStartsWithAteli,
  pageEndFloatMetrics,
};

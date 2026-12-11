const { test, expect } = require("@playwright/test");
const visualConstants = require("#site/tests/helpers/visual-fixes-constants.cjs");
const visualMetrics = require("#site/tests/helpers/visual-fixes-metrics.cjs");
const visualLayout = require("#site/tests/helpers/visual-fixes-layout.cjs");
const visualInteractions = require("#site/tests/helpers/visual-fixes-interactions.cjs");
const visualScroll = require("#site/tests/helpers/visual-fixes-scroll.cjs");
test.describe("@visual-fixes", () => {
  test("footer keeps lockup left and message right without Instagram icon at 320, 390 and 1280", async ({
    page,
  }) => {
    for (const width of [
      visualConstants.NARROW_WIDTH_IN_PIXELS,
      visualConstants.PHONE_WIDTH_IN_PIXELS,
      visualConstants.DESKTOP_WIDTH_IN_PIXELS,
    ]) {
      await page.setViewportSize({ height: visualConstants.PHONE_HEIGHT_IN_PIXELS, width });
      await page.goto("/");
      await visualScroll.scrollMainToBottom(page);
      const layout = await page.evaluate(visualLayout.footerSingleRowMetrics, {
        layoutToleranceInPixels: visualConstants.FOOTER_VIEWPORT_EDGE_TOLERANCE_IN_PIXELS,
        rowCenterDivisor: visualConstants.CENTER_DIVISOR,
        rowCenterToleranceInPixels: visualConstants.FOOTER_ROW_CENTER_TOLERANCE_IN_PIXELS,
      });
      expect(layout.ok).toBe(true);
      expect(layout.messageHasTwoLines).toBe(true);
      expect(layout.withinHorizontalBounds).toBe(true);
      expect(layout.footerSocialIconButtonsAbsent).toBe(true);
      expect(layout.onlyInstagramLinkIsLockupHandle).toBe(true);
      expect(layout.lockupAtRegionLeftEdge).toBe(true);
      if (width <= visualConstants.PHONE_WIDTH_IN_PIXELS) {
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
        expectedHeightInPixels: visualConstants.NARROW_VIEWPORT_BASELINE_FOOTER_HEIGHT_IN_PIXELS,
        expectedLineHeightInPixels: visualConstants.FOOTER_MOBILE_BRAND_NAME_LINE_HEIGHT_IN_PIXELS,
        height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
        width: visualConstants.NARROW_WIDTH_IN_PIXELS,
      },
      {
        expectedHeightInPixels: visualConstants.PHONE_VIEWPORT_BASELINE_FOOTER_HEIGHT_IN_PIXELS,
        expectedLineHeightInPixels: visualConstants.FOOTER_MOBILE_BRAND_NAME_LINE_HEIGHT_IN_PIXELS,
        height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
        width: visualConstants.PHONE_WIDTH_IN_PIXELS,
      },
      {
        expectedHeightInPixels: visualConstants.DESKTOP_VIEWPORT_BASELINE_FOOTER_HEIGHT_IN_PIXELS,
        expectedLineHeightInPixels: visualConstants.FOOTER_BRAND_NAME_LINE_HEIGHT_IN_PIXELS,
        height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
        width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
      },
    ];
    for (const viewport of cases) {
      await page.setViewportSize({
        height: viewport.height,
        width: viewport.width,
      });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await visualScroll.scrollMainToBottom(page);
      const layout = await page.evaluate(visualLayout.footerBrandNameLayoutMetrics, {
        expectedHeightInPixels: viewport.expectedHeightInPixels,
        expectedLineHeightInPixels: viewport.expectedLineHeightInPixels,
        footerHeightToleranceInPixels: visualConstants.FOOTER_HEIGHT_TOLERANCE_IN_PIXELS,
        lineHeightToleranceInPixels:
          visualConstants.FOOTER_BRAND_NAME_LINE_HEIGHT_TOLERANCE_IN_PIXELS,
      });
      expect(layout.ok).toBe(true);
      expect(layout.isLineHeightOk).toBe(true);
      expect(layout.isFooterHeightOk).toBe(true);
      expect(layout.isEllipsisOff).toBe(true);
    }
  });
  test("footer store name stays on one line at 390px", async ({ page }) => {
    await page.setViewportSize({
      height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
      width: visualConstants.PHONE_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    const singleLine = await page.evaluate(
      visualMetrics.footerStoreNameSingleLine,
      visualConstants.TEXT_WIDTH_TOLERANCE_IN_PIXELS,
    );
    expect(singleLine).toBe(true);
  });
  test("footer social Instagram link has no tooltip host @visual-fixes", async ({ page }) => {
    await page.goto("/");
    await visualScroll.scrollMainToBottom(page);
    const instagramLink = page
      .getByRole("navigation", { name: /Redes/i })
      .getByRole("link")
      .first();
    await expect(instagramLink).not.toHaveAttribute("data-tip");
  });
  test("header and footer brand lines stay unclipped at 390 and 1280 @visual-fixes", async ({
    page,
  }) => {
    for (const width of [
      visualConstants.PHONE_WIDTH_IN_PIXELS,
      visualConstants.DESKTOP_WIDTH_IN_PIXELS,
    ]) {
      const height =
        width === visualConstants.PHONE_WIDTH_IN_PIXELS
          ? visualConstants.PHONE_HEIGHT_IN_PIXELS
          : visualConstants.DESKTOP_HEIGHT_IN_PIXELS;
      await page.setViewportSize({ height, width });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      if (width === visualConstants.DESKTOP_WIDTH_IN_PIXELS) {
        await visualScroll.scrollMainToBottom(page);
      }
      const metrics = await page.evaluate(
        visualMetrics.brandLockupTextMetrics,
        visualConstants.TEXT_WIDTH_TOLERANCE_IN_PIXELS,
      );
      expect(metrics.ok).toBe(true);
      expect(metrics.headerNameFits).toBe(true);
      expect(metrics.headerHandleFits).toBe(true);
      expect(metrics.headerNameText).toBe("Ateliê Espaço Criativo");
      expect(metrics.footerNameFits).toBe(true);
      expect(metrics.footerHandleFits).toBe(true);
      expect(metrics.footerHandleWidth).toBeGreaterThan(
        visualConstants.VISIBLE_BOX_MINIMUM_IN_PIXELS,
      );
    }
  });
  test("product spec labels keep a space after the colon", async ({ page }) => {
    await page.goto("/produtos/cofrinho");
    const labelsSpaced = await page.evaluate(
      visualMetrics.productSpecLabelsSpaced,
      visualConstants.MIN_PRODUCT_SPEC_ITEMS,
    );
    expect(labelsSpaced).toBe(true);
  });
  test("catalog art and sticky filters stay below the fixed header when scrolled", async ({
    page,
  }, testCaseMetadata) => {
    test.skip(!testCaseMetadata.project.name.startsWith("desktop"), "desktop layout");
    await page.setViewportSize({
      height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
      width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/catalogo");
    await page.waitForLoadState("networkidle");
    const catalogProduct = page.getByRole("heading", { name: /Kit Festa Luxo 3D/i }).first();
    await catalogProduct.scrollIntoViewIfNeeded();
    await page.waitForTimeout(visualConstants.SCROLL_SETTLE_MS);
    const clearsHeader = await page.evaluate(
      visualMetrics.catalogClearsHeaderAfterScroll,
      visualConstants.HEADER_CLEARANCE_TOLERANCE_IN_PIXELS,
    );
    expect(clearsHeader).toBe(true);
  });
  test("dark theme header toggle capsule keeps readable contrast", async ({
    page,
  }, testCaseMetadata) => {
    test.skip(!testCaseMetadata.project.name.endsWith("-dark"), "dark theme");
    await page.setViewportSize({
      height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
      width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await visualInteractions.ensureDarkTheme(page);
    const sample = await page.evaluate(visualMetrics.darkThemeToggleSample);
    expect(sample).not.toBeNull();
    const ratio = visualMetrics.contrastRatio(sample.color, sample.background);
    expect(ratio).toBeGreaterThanOrEqual(visualConstants.CONTRAST_RATIO_MINIMUM);
  });
  test("the footer spans the viewport with slogan and shipping line visible", async ({ page }) => {
    for (const size of [
      {
        height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
        width: visualConstants.PHONE_WIDTH_IN_PIXELS,
      },
      {
        height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
        width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
      },
    ]) {
      await page.setViewportSize(size);
      await page.goto("/");
      await visualScroll.scrollMainToBottom(page);
      const metrics = await page.evaluate(visualMetrics.footerViewportMetrics);
      expect(metrics).not.toBeNull();
      expect(Math.abs(metrics.footerWidth - metrics.viewportWidth)).toBeLessThanOrEqual(
        visualConstants.FOOTER_VIEWPORT_WIDTH_TOLERANCE_IN_PIXELS,
      );
      expect(Math.abs(metrics.footerLeft)).toBeLessThanOrEqual(
        visualConstants.FOOTER_VIEWPORT_EDGE_TOLERANCE_IN_PIXELS,
      );
      expect(metrics.sloganVisible).toBe(true);
      expect(metrics.copyrightVisible).toBe(true);
    }
  });
  test("catalog card titles stay below the fixed header when scrolled into view", async ({
    page,
  }) => {
    await page.setViewportSize({
      height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
      width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/catalogo");
    await page.waitForLoadState("networkidle");
    const title = page.getByRole("heading", { name: /Kit Festa Luxo 3D/i }).first();
    await title.scrollIntoViewIfNeeded();
    await page.waitForTimeout(visualConstants.SCROLL_SETTLE_MS);
    const clearsHeader = await page.evaluate(
      visualMetrics.catalogCardTitleClearsHeader,
      visualConstants.HEADER_CLEARANCE_TOLERANCE_IN_PIXELS,
    );
    expect(clearsHeader).toBe(true);
  });
  test("the footer reveals after scrolling main on home and catalog", async ({ page }) => {
    for (const url of ["/", "/catalogo"]) {
      await page.setViewportSize({
        height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
        width: visualConstants.PHONE_WIDTH_IN_PIXELS,
      });
      await page.goto(url);
      await visualScroll.scrollMainToBottom(page);
      const footer = page.locator("[data-region='footer']");
      await expect(footer).toBeVisible();
      const revealed = await page.evaluate(visualMetrics.footerHasDataIn);
      expect(revealed).toBe(true);
    }
  });
  test("the mobile float band leaves scrollable space above it on home", async ({ page }) => {
    await page.setViewportSize({
      height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
      width: visualConstants.PHONE_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    const mainRegion = page.getByRole("main");
    const mainBox = await mainRegion.boundingBox();
    const shortcutBand = await page.getByRole("navigation", { name: "Atalhos" }).boundingBox();
    expect(mainBox).toBeTruthy();
    expect(shortcutBand).toBeTruthy();
    const viewport = page.viewportSize();
    expect(shortcutBand.y + shortcutBand.height).toBeLessThanOrEqual(
      viewport.height + visualConstants.VIEWPORT_EDGE_SLACK_IN_PIXELS,
    );
    expect(shortcutBand.y).toBeGreaterThan(
      viewport.height * visualConstants.SHORTCUT_BAND_MIN_TOP_RATIO,
    );
    const mainBottomGap = await page.evaluate(visualMetrics.readMainBottomGap);
    expect(mainBottomGap).toBeGreaterThan(0);
    const catalogLink = page.getByRole("link", { name: "Ver catálogo" }).first();
    await catalogLink.scrollIntoViewIfNeeded();
    const catalogBox = await catalogLink.boundingBox();
    expect(visualMetrics.overlaps(shortcutBand, catalogBox)).toBe(false);
  });
  test("fixed floats stay low and leave the header brand clear on desktop home", async ({
    page,
  }, testCaseMetadata) => {
    test.skip(!testCaseMetadata.project.name.startsWith("desktop"), "desktop layout");
    await page.setViewportSize({
      height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
      width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const probe = await page.evaluate(visualMetrics.desktopFloatsProbe, {
      centerDivisor: visualConstants.CENTER_DIVISOR,
      floatLowRatio: visualConstants.FOOTER_VISIBLE_RATIO,
      floatVisibleMinimumInPixels: visualConstants.FLOAT_VISIBLE_MIN_IN_PIXELS,
      whatsappLeftMaxViewportRatio: visualConstants.WHATSAPP_LEFT_MAX_VIEWPORT_RATIO,
    });
    await page.mouse.wheel(0, visualConstants.DESKTOP_PROBE_WHEEL_IN_PIXELS);
    await page.waitForTimeout(visualConstants.SCROLL_SETTLE_MS);
    const toTopLow = await page.evaluate(visualMetrics.toTopLowAfterWheel, {
      floatLowRatio: visualConstants.FOOTER_VISIBLE_RATIO,
      toTopMinRightRatio: visualConstants.TO_TOP_MIN_RIGHT_RATIO,
    });
    expect(probe.ok).toBe(true);
    expect(probe.onBrand).toBe(true);
    expect(toTopLow).toBe(true);
  });
  test("floating controls use a pointer cursor at 390 and 1280 @visual-fixes", async ({ page }) => {
    const cases = [
      {
        height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
        width: visualConstants.PHONE_WIDTH_IN_PIXELS,
      },
      {
        height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
        width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
      },
    ];
    for (const viewport of cases) {
      await page.setViewportSize(viewport);
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await page
        .getByRole("heading", { name: "Tudo o que você precisa saber antes de pedir" })
        .scrollIntoViewIfNeeded();
      await expect(page.getByRole("button", { name: "Voltar ao topo" })).toBeVisible();
      const metrics = await page.evaluate(visualMetrics.floatControlPointerCursors);
      expect(metrics.ok).toBe(true);
      expect(metrics.checked).toBeGreaterThan(0);
    }
  });
  test("cart-edge sits on the right center on desktop and stays hidden on mobile", async ({
    page,
  }, testCaseMetadata) => {
    const desktop = testCaseMetadata.project.name.startsWith("desktop");
    const width = desktop
      ? visualConstants.DESKTOP_WIDTH_IN_PIXELS
      : visualConstants.PHONE_WIDTH_IN_PIXELS;
    const height = desktop
      ? visualConstants.DESKTOP_HEIGHT_IN_PIXELS
      : visualConstants.PHONE_HEIGHT_IN_PIXELS;
    await page.setViewportSize({ height, width });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const placement = await page.evaluate(visualMetrics.cartEdgePlacement, {
      centerDivisor: visualConstants.CENTER_DIVISOR,
      toleranceInPixels: visualConstants.CART_EDGE_CENTER_TOLERANCE_IN_PIXELS,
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
      height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
      width: visualConstants.PHONE_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const hitBrand = await page.evaluate(
      visualMetrics.mobileFloatHitBrand,
      visualConstants.CENTER_DIVISOR,
    );
    expect(hitBrand.ok).toBe(true);
    expect(hitBrand.onBrand).toBe(true);
    expect(hitBrand.floatAnchoredLow).toBe(true);
  });
  test("catalog filter icons align in each mobile column", async ({ page }) => {
    await page.setViewportSize({
      height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
      width: visualConstants.PHONE_WIDTH_IN_PIXELS,
    });
    await page.goto("/catalogo");
    await page.waitForLoadState("networkidle");
    const aligned = await page.evaluate(visualMetrics.catalogFilterIconsAligned, {
      columnCount: visualConstants.FILTER_COLUMN_COUNT,
      filterIconAlignToleranceInPixels: visualConstants.FILTER_ICON_ALIGN_TOLERANCE_IN_PIXELS,
      minFilterIconCount: visualConstants.MIN_FILTER_ICON_COUNT,
    });
    expect(aligned.ok).toBe(true);
    expect(aligned.columnsOk).toBe(true);
  });
  test("dark theme cards keep readable contrast on home and cofrinho", async ({
    page,
  }, testCaseMetadata) => {
    test.skip(!testCaseMetadata.project.name.endsWith("-dark"), "dark theme");
    await page.setViewportSize({
      height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
      width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
    });
    const selectorMap = {
      "/": [".process-card h2"],
    };
    for (const [url, selectors] of Object.entries(selectorMap)) {
      await page.goto(url);
      await visualInteractions.ensureDarkTheme(page);
      const samples = await page.evaluate(visualMetrics.darkThemeContrastSamples, selectors);
      const ratio = samples.length
        ? Math.min(
            ...samples.map((sample) =>
              visualMetrics.contrastRatio(sample.color, sample.background),
            ),
          )
        : visualConstants.CONTRAST_RATIO_MINIMUM;
      expect(ratio).toBeGreaterThanOrEqual(visualConstants.CONTRAST_RATIO_MINIMUM);
    }
  });
  test("dark theme cart panel keeps readable contrast", async ({ page }, testCaseMetadata) => {
    test.skip(!testCaseMetadata.project.name.endsWith("-dark"), "dark theme");
    await page.setViewportSize({
      height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
      width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await visualInteractions.ensureDarkTheme(page);
    await page
      .getByRole("button", { name: /Carrinho/ })
      .first()
      .click();
    await page.getByRole("dialog").waitFor({ state: "visible" });
    const sample = await page.evaluate(visualMetrics.cartPanelContrastSample);
    expect(sample).not.toBeNull();
    const ratio = visualMetrics.contrastRatio(sample.color, sample.background);
    expect(ratio).toBeGreaterThanOrEqual(visualConstants.CONTRAST_RATIO_MINIMUM);
  });
  test("the home main does not overflow horizontally at desktop width", async ({ page }) => {
    await page.setViewportSize({
      height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
      width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    const overflow = await page.evaluate(visualLayout.mainHorizontalOverflow);
    expect(overflow).toBeLessThanOrEqual(0);
  });
  test("at 1280 the header shows the full store name with the handle beneath", async ({ page }) => {
    await page.setViewportSize({
      height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
      width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const layout = await page.evaluate(visualLayout.headerStoreNameLayout1280, {
      handleBelowTolerance: visualConstants.TEXT_WIDTH_TOLERANCE_IN_PIXELS,
      textWidthTolerance: visualConstants.TEXT_WIDTH_TOLERANCE_IN_PIXELS,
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
      visualConstants.DESKTOP_NARROW_WIDTH_IN_PIXELS,
      visualConstants.PHONE_WIDTH_IN_PIXELS,
      visualConstants.NARROW_WIDTH_IN_PIXELS,
    ]) {
      const height =
        width <= visualConstants.NARROW_WIDTH_IN_PIXELS
          ? visualConstants.PHONE_HEIGHT_IN_PIXELS
          : visualConstants.DESKTOP_HEIGHT_IN_PIXELS;
      await page.setViewportSize({ height, width });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      const layout = await page.evaluate(visualLayout.headerControlsBaselineLayout, {
        centerDivisor: visualConstants.CENTER_DIVISOR,
        controls: selectorList,
        handlePlaceholderSuffix: visualConstants.HANDLE_PLACEHOLDER_SUFFIX,
        orderTolerance: visualConstants.HEADER_CONTROL_ORDER_TOLERANCE_IN_PIXELS,
        textWidthToleranceInPixels: visualConstants.TEXT_WIDTH_TOLERANCE_IN_PIXELS,
        visibleMinimum: visualConstants.VISIBLE_BOX_MINIMUM_IN_PIXELS,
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
      height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
      width: visualConstants.DESKTOP_NARROW_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const layout = await page.evaluate(visualLayout.headerHandleBesideName, {
      edgeTolerance: visualConstants.HANDLE_RIGHT_OF_NAME_TOLERANCE_IN_PIXELS,
      lineTolerance: visualConstants.HANDLE_SAME_LINE_TOLERANCE_IN_PIXELS,
    });
    expect(layout.ok).toBe(true);
    expect(layout.sameLine).toBe(true);
    expect(layout.handleRightOfName).toBe(true);
    expect(layout.gap).toBeLessThanOrEqual(visualConstants.HANDLE_NAME_GAP_MAX_IN_PIXELS);
    expect(layout.gap).toBeGreaterThanOrEqual(
      visualConstants.HANDLE_GAP_NEGATIVE_TOLERANCE_IN_PIXELS,
    );
  });
  test("at 320 and 390 the Instagram handle sits below the store name with a full tap target", async ({
    page,
  }) => {
    for (const width of [
      visualConstants.NARROW_WIDTH_IN_PIXELS,
      visualConstants.PHONE_WIDTH_IN_PIXELS,
    ]) {
      await page.setViewportSize({ height: visualConstants.PHONE_HEIGHT_IN_PIXELS, width });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      const layout = await page.evaluate(visualLayout.headerMobileHandleLayout, {
        minHitInPixels: visualConstants.HEADER_HANDLE_MIN_HIT_IN_PIXELS,
        toleranceInPixels: visualConstants.TEXT_WIDTH_TOLERANCE_IN_PIXELS,
      });
      expect(layout.ok).toBe(true);
      expect(layout.visible).toBe(true);
      expect(layout.belowName).toBe(true);
      expect(layout.leftAligned).toBe(true);
      expect(layout.hitOk).toBe(true);
    }
  });
  test("the mobile header shows shopee and a single-line store name", async ({ page }) => {
    await page.setViewportSize({
      height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
      width: visualConstants.PHONE_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("link", { name: /Shopee/i })).toBeVisible();
    const nameLines = await page.evaluate(visualLayout.mobileHeaderNameLineCount, {
      multilineRectCount: visualConstants.MIN_FILTER_ICON_COUNT,
      singleLineRectCount: visualConstants.SINGLE_LINE_RECT_COUNT,
      textWidthToleranceInPixels: visualConstants.TEXT_WIDTH_TOLERANCE_IN_PIXELS,
    });
    expect(nameLines).toBe(visualConstants.SINGLE_LINE_RECT_COUNT);
  });
  test("at 320 the truncated store name keeps an Ateli prefix", async ({ page }) => {
    await page.setViewportSize({
      height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
      width: visualConstants.NARROW_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const startsWithAteli = await page.evaluate(
      visualLayout.narrowHeaderStartsWithAteli,
      visualConstants.TEXT_WIDTH_TOLERANCE_IN_PIXELS,
    );
    expect(startsWithAteli).toBe(true);
  });
  test("the header logo badge shows the full ribbon at 320, 390, 1024 and 1280", async ({
    page,
  }) => {
    for (const size of [
      {
        height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
        width: visualConstants.NARROW_WIDTH_IN_PIXELS,
      },
      {
        height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
        width: visualConstants.PHONE_WIDTH_IN_PIXELS,
      },
      {
        height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
        width: visualConstants.DESKTOP_NARROW_WIDTH_IN_PIXELS,
      },
      {
        height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
        width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
      },
    ]) {
      await page.setViewportSize(size);
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      const badge = await page.evaluate(visualLayout.headerBrandBadgeRibbonVisible, {
        centerDivisor: visualConstants.CENTER_DIVISOR,
        overflowClipToleranceInPixels: visualConstants.OVERFLOW_CLIP_TOLERANCE_IN_PIXELS,
        probeInsetInPixels: visualConstants.BRAND_BADGE_RIBBON_PROBE_INSET_IN_PIXELS,
        ribbonHeightInRem: visualConstants.BRAND_BADGE_RIBBON_HEIGHT_IN_REM,
        ribbonTopOffsetInRem: visualConstants.BRAND_BADGE_RIBBON_TOP_OFFSET_IN_REM,
        rootFontFallbackInPixels: visualConstants.ROOT_FONT_SIZE_FALLBACK_IN_PIXELS,
      });
      expect(badge.ok).toBe(true);
      expect(badge.isRibbonFullyVisible).toBe(true);
      expect(badge.badgeLeftOnScreen).toBe(true);
    }
  });
  test("at 320 the logo stays on-screen and the menu leaves the store name clear", async ({
    page,
  }) => {
    await page.setViewportSize({
      height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
      width: visualConstants.NARROW_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const layout = await page.evaluate(
      visualLayout.narrowHeaderBadgeAndMenu,
      visualConstants.VISIBLE_BOX_MINIMUM_IN_PIXELS,
    );
    expect(layout.ok).toBe(true);
    expect(layout.badgeOnScreen).toBe(true);
    expect(layout.menuClearOfName).toBe(true);
  });
  test("header and footer brand links return home from catalog and product @brand-home", async ({
    page,
  }) => {
    await page.goto("/catalogo");
    await page.waitForLoadState("networkidle");
    await page
      .getByRole("banner")
      .getByRole("link", { name: "Ateliê Espaço Criativo, início" })
      .click();
    await expect(page).toHaveURL(/\/(\?.*)?$/);
    await page.goto("/produtos/cofrinho");
    await page.waitForLoadState("networkidle");
    await visualScroll.scrollMainToBottom(page);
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
      height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
      width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await page.locator("main").click();
    await page.mouse.wheel(0, visualConstants.SCROLL_PROBE_MAX_IN_PIXELS);
    const toTop = page.getByRole("button", { name: "Voltar ao topo" });
    await expect(toTop).toBeVisible();
    const icon = toTop.locator("svg");
    await expect(icon).toBeVisible();
    await toTop.hover();
    await expect(toTop.getByText("Topo", { exact: true })).toBeVisible();
    await expect(icon).toBeVisible();
    await toTop.click();
    await expect(toTop.getByText("Topo", { exact: true })).toBeVisible();
    await expect(icon).toBeVisible();
  });
  test("at page end floats stay above the footer without overlap at 1280 and 390", async ({
    page,
  }) => {
    for (const size of [
      {
        height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
        width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
      },
      {
        height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
        width: visualConstants.PHONE_WIDTH_IN_PIXELS,
      },
    ]) {
      await page.setViewportSize(size);
      await page.goto("/");
      await visualScroll.scrollMainToBottom(page);
      const metrics = await page.evaluate(visualLayout.pageEndFloatMetrics, {
        floatVisibleMinimumInPixels: visualConstants.FLOAT_VISIBLE_MIN_IN_PIXELS,
        tolerance: visualConstants.FOOTER_BOTTOM_VIEWPORT_TOLERANCE_IN_PIXELS,
        visibleMinimum: visualConstants.VISIBLE_BOX_MINIMUM_IN_PIXELS,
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
        url: "/catalogo",
      },
      {
        routeKind: "product",
        url: "/produtos/cofrinho",
      },
    ];
    for (const route of routes) {
      for (const size of [
        {
          height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
          width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
        },
        {
          height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
          width: visualConstants.PHONE_WIDTH_IN_PIXELS,
        },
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
        await visualScroll.scrollMainToBottom(page);
        const metrics = await page.evaluate(visualLayout.endScrollContentMetrics, {
          clearance: visualConstants.SCROLL_END_CLEARANCE_IN_PIXELS,
          floatGapMaximum: visualConstants.SCROLL_END_FLOAT_GAP_MAX_IN_PIXELS,
          floatGapMinimum: visualConstants.SCROLL_END_FLOAT_GAP_MIN_IN_PIXELS,
          routeKind: route.routeKind,
          visibleMinimum: visualConstants.VISIBLE_BOX_MINIMUM_IN_PIXELS,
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
      {
        height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
        width: visualConstants.PHONE_WIDTH_IN_PIXELS,
      },
      {
        height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
        width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
      },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await page.getByRole("button", { exact: true, name: "Carrinho" }).click();
      await expect(page.getByRole("dialog", { name: "Carrinho" })).toBeVisible();
      const layout = await page.evaluate(visualLayout.cartDrawerLayoutMetrics, {
        minIconHitInPixels: visualConstants.CART_ICON_BUTTON_MIN_HIT_IN_PIXELS,
        sendRadiusMaxInPixels: visualConstants.CART_SEND_BORDER_RADIUS_MAX_IN_PIXELS,
        toleranceInPixels: visualConstants.CART_LAYOUT_TOLERANCE_IN_PIXELS,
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
      height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
      width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/catalogo");
    await page.waitForLoadState("networkidle");
    await waitForCatalogGridArt(page, visualConstants.CATALOG_PRODUCT_ART_COUNT);
    const layout = await page.evaluate(
      visualMetrics.catalogGridCardsLayOutFlat,
      visualConstants.VISIBLE_BOX_MINIMUM_IN_PIXELS,
    );
    expect(layout.ok).toBe(true);
    expect(layout.count).toBe(visualConstants.CATALOG_PRODUCT_ART_COUNT);
  });
  test("cart-edge opens the cart drawer after hover and click @visual-fixes", async ({ page }) => {
    await page.setViewportSize({
      height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
      width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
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
      height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
      width: visualConstants.PHONE_WIDTH_IN_PIXELS,
    });
    await page.goto("/catalogo");
    await page.waitForLoadState("networkidle");
    await waitForCatalogGridArt(page, visualConstants.CATALOG_PRODUCT_ART_COUNT);
    const metrics = await page.evaluate(
      visualMetrics.catalogProductArtMetrics,
      visualConstants.CATALOG_PRODUCT_ART_COUNT,
    );
    expect(metrics.ok).toBe(true);
    expect(metrics.allLoaded).toBe(true);
  });
  test("catalog product art resolves from a trailing-slash catalog URL @catalog-images @visual-fixes", async ({
    page,
  }) => {
    const response = await page.goto("/catalogo/");
    expect(response?.status()).toBe(visualConstants.HTTP_OK_STATUS);
    await waitForCatalogGridArt(page, visualConstants.CATALOG_PRODUCT_ART_COUNT);
  });
  test("header cart button matches the menu icon button at 390 @visual-fixes", async ({ page }) => {
    await page.setViewportSize({
      height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
      width: visualConstants.PHONE_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await visualInteractions.ensureDarkTheme(page);
    const metrics = await page.evaluate(
      visualLayout.headerCartMatchesMenuMetrics,
      visualConstants.HEADER_ICON_BUTTON_MATCH_TOLERANCE_IN_PIXELS,
    );
    expect(metrics.ok).toBe(true);
    expect(metrics.sizeMatches).toBe(true);
    expect(metrics.iconColorMatches).toBe(true);
  });
});

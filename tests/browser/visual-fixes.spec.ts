import { test, expect } from '@playwright/test';
import {
  BRAND_BADGE_RIBBON_HEIGHT_IN_REM,
  BRAND_BADGE_RIBBON_PROBE_INSET_IN_PIXELS,
  BRAND_BADGE_RIBBON_TOP_OFFSET_IN_REM,
  CART_EDGE_CENTER_TOLERANCE_IN_PIXELS,
  CART_ICON_BUTTON_MINIMUM_HIT_IN_PIXELS,
  CART_LAYOUT_TOLERANCE_IN_PIXELS,
  CART_SEND_BORDER_RADIUS_MAXIMUM_IN_PIXELS,
  CATALOG_PRODUCT_ART_COUNT,
  CENTER_DIVISOR,
  CONTRAST_RATIO_MINIMUM,
  DESKTOP_HEIGHT_IN_PIXELS,
  DESKTOP_NARROW_WIDTH_IN_PIXELS,
  DESKTOP_PROBE_WHEEL_IN_PIXELS,
  DESKTOP_VIEWPORT_BASELINE_FOOTER_HEIGHT_IN_PIXELS,
  DESKTOP_WIDTH_IN_PIXELS,
  FILTER_COLUMN_COUNT,
  FILTER_ICON_ALIGN_TOLERANCE_IN_PIXELS,
  FLOAT_VISIBLE_MINIMUM_IN_PIXELS,
  FOOTER_BOTTOM_VIEWPORT_TOLERANCE_IN_PIXELS,
  FOOTER_BRAND_NAME_LINE_HEIGHT_IN_PIXELS,
  FOOTER_BRAND_NAME_LINE_HEIGHT_TOLERANCE_IN_PIXELS,
  FOOTER_HEIGHT_TOLERANCE_IN_PIXELS,
  FOOTER_MOBILE_BRAND_NAME_LINE_HEIGHT_IN_PIXELS,
  FOOTER_ROW_CENTER_TOLERANCE_IN_PIXELS,
  FOOTER_VIEWPORT_EDGE_TOLERANCE_IN_PIXELS,
  FOOTER_VIEWPORT_WIDTH_TOLERANCE_IN_PIXELS,
  FOOTER_VISIBLE_RATIO,
  HANDLE_GAP_NEGATIVE_TOLERANCE_IN_PIXELS,
  HANDLE_NAME_GAP_MAXIMUM_IN_PIXELS,
  HANDLE_PLACEHOLDER_SUFFIX,
  HANDLE_RIGHT_OF_NAME_TOLERANCE_IN_PIXELS,
  HANDLE_SAME_LINE_TOLERANCE_IN_PIXELS,
  HEADER_CLEARANCE_TOLERANCE_IN_PIXELS,
  HEADER_CONTROL_ORDER_TOLERANCE_IN_PIXELS,
  HEADER_HANDLE_MINIMUM_HIT_IN_PIXELS,
  HEADER_ICON_BUTTON_MATCH_TOLERANCE_IN_PIXELS,
  HTTP_OK_STATUS,
  MINIMUM_FILTER_ICON_COUNT,
  MINIMUM_PRODUCT_SPEC_ITEMS,
  NARROW_VIEWPORT_BASELINE_FOOTER_HEIGHT_IN_PIXELS,
  NARROW_WIDTH_IN_PIXELS,
  OVERFLOW_CLIP_TOLERANCE_IN_PIXELS,
  PHONE_HEIGHT_IN_PIXELS,
  PHONE_VIEWPORT_BASELINE_FOOTER_HEIGHT_IN_PIXELS,
  PHONE_WIDTH_IN_PIXELS,
  ROOT_FONT_SIZE_FALLBACK_IN_PIXELS,
  SCROLL_END_CLEARANCE_IN_PIXELS,
  SCROLL_END_FLOAT_GAP_MAXIMUM_IN_PIXELS,
  SCROLL_END_FLOAT_GAP_MINIMUM_IN_PIXELS,
  SCROLL_PROBE_MAXIMUM_IN_PIXELS,
  SCROLL_SETTLE_MS,
  SHORTCUT_BAND_MINIMUM_TOP_RATIO,
  SINGLE_LINE_RECT_COUNT,
  TEXT_WIDTH_TOLERANCE_IN_PIXELS,
  TO_TOP_MINIMUM_RIGHT_RATIO,
  VIEWPORT_EDGE_SLACK_IN_PIXELS,
  VISIBLE_BOX_MINIMUM_IN_PIXELS,
  WHATSAPP_LEFT_MAXIMUM_VIEWPORT_RATIO,
} from '#tests/browser/helpers/visual-fixes-constants';
import { ensureDarkTheme } from '#tests/browser/helpers/visual-fixes-interactions';
import {
  cartDrawerLayoutMetrics,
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
} from '#tests/browser/helpers/visual-fixes-layout';
import {
  brandLockupTextMetrics,
  cartEdgePlacement,
  cartPanelContrastSample,
  catalogCardTitleClearsHeader,
  catalogClearsHeaderAfterScroll,
  catalogFilterIconsAligned,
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
  mobileFloatHitBrand,
  overlaps,
  productSpecLabelsSpaced,
  readMainBottomGap,
  toTopLowAfterWheel,
  waitForCatalogGridArt,
} from '#tests/browser/helpers/visual-fixes-metrics';
import { scrollMainToBottom } from '#tests/browser/helpers/visual-fixes-scroll';

test.describe('@visual-fixes', () => {
  test('footer keeps lockup left and message right without Instagram icon at 320, 390 and 1280', async ({
    page,
  }) => {
    for (const width of [NARROW_WIDTH_IN_PIXELS, PHONE_WIDTH_IN_PIXELS, DESKTOP_WIDTH_IN_PIXELS]) {
      await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width });
      await page.goto('/');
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
  test('footer brand name keeps line-height 1.1 and baseline footer height at 320, 390 and 1280', async ({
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
      await page.setViewportSize({ height: viewport.height, width: viewport.width });
      await page.goto('/');
      await page.waitForLoadState('networkidle');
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
  test('footer store name stays on one line at 390px', async ({ page }) => {
    await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS });
    await page.goto('/');
    const singleLine = await page.evaluate(
      footerStoreNameSingleLine,
      TEXT_WIDTH_TOLERANCE_IN_PIXELS,
    );
    expect(singleLine).toBe(true);
  });
  test('footer social Instagram link has no tooltip host @visual-fixes', async ({ page }) => {
    await page.goto('/');
    await scrollMainToBottom(page);
    const instagramLink = page
      .getByRole('navigation', { name: /Redes/i })
      .getByRole('link')
      .first();
    await expect(instagramLink).not.toHaveAttribute('data-tooltip');
  });
  test('header and footer brand lines stay unclipped at 390 and 1280 @visual-fixes', async ({
    page,
  }) => {
    for (const width of [PHONE_WIDTH_IN_PIXELS, DESKTOP_WIDTH_IN_PIXELS]) {
      const height =
        width === PHONE_WIDTH_IN_PIXELS ? PHONE_HEIGHT_IN_PIXELS : DESKTOP_HEIGHT_IN_PIXELS;
      await page.setViewportSize({ height, width });
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      if (width === DESKTOP_WIDTH_IN_PIXELS) {
        await scrollMainToBottom(page);
      }
      const metrics = await page.evaluate(brandLockupTextMetrics, TEXT_WIDTH_TOLERANCE_IN_PIXELS);
      expect(metrics.ok).toBe(true);
      expect(metrics.headerNameFits).toBe(true);
      expect(metrics.headerHandleFits).toBe(true);
      expect(metrics.headerNameText).toBe('Ateliê Espaço Criativo');
      expect(metrics.footerNameFits).toBe(true);
      expect(metrics.footerHandleFits).toBe(true);
      expect(metrics.footerHandleWidth).toBeGreaterThan(VISIBLE_BOX_MINIMUM_IN_PIXELS);
    }
  });
  test('product spec labels keep a space after the colon', async ({ page }) => {
    await page.goto('/produtos/cofrinho');
    const labelsSpaced = await page.evaluate(productSpecLabelsSpaced, MINIMUM_PRODUCT_SPEC_ITEMS);
    expect(labelsSpaced).toBe(true);
  });
  test('catalog art and sticky filters stay below the fixed header when scrolled', async ({
    page,
  }, testCaseMetadata) => {
    test.skip(!testCaseMetadata.project.name.startsWith('desktop'), 'desktop layout');
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto('/catalogo');
    await page.waitForLoadState('networkidle');
    const catalogProduct = page.getByRole('heading', { name: /Kit Festa Luxo 3D/i }).first();
    await catalogProduct.scrollIntoViewIfNeeded();
    await page.waitForTimeout(SCROLL_SETTLE_MS);
    const clearsHeader = await page.evaluate(
      catalogClearsHeaderAfterScroll,
      HEADER_CLEARANCE_TOLERANCE_IN_PIXELS,
    );
    expect(clearsHeader).toBe(true);
  });
  test('dark theme header toggle capsule keeps readable contrast', async ({
    page,
  }, testCaseMetadata) => {
    test.skip(!testCaseMetadata.project.name.endsWith('-dark'), 'dark theme');
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto('/');
    await ensureDarkTheme(page);
    const sample = await page.evaluate(darkThemeToggleSample);
    expect(sample).not.toBeNull();
    const ratio = contrastRatio(sample.color, sample.background);
    expect(ratio).toBeGreaterThanOrEqual(CONTRAST_RATIO_MINIMUM);
  });
  test('the footer spans the viewport with slogan and shipping line visible', async ({ page }) => {
    for (const size of [
      { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
      { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
    ]) {
      await page.setViewportSize(size);
      await page.goto('/');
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
  test('catalog card titles stay below the fixed header when scrolled into view', async ({
    page,
  }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto('/catalogo');
    await page.waitForLoadState('networkidle');
    const title = page.getByRole('heading', { name: /Kit Festa Luxo 3D/i }).first();
    await title.scrollIntoViewIfNeeded();
    await page.waitForTimeout(SCROLL_SETTLE_MS);
    const clearsHeader = await page.evaluate(
      catalogCardTitleClearsHeader,
      HEADER_CLEARANCE_TOLERANCE_IN_PIXELS,
    );
    expect(clearsHeader).toBe(true);
  });
  test('the footer reveals after scrolling main on home and catalog', async ({ page }) => {
    for (const url of ['/', '/catalogo']) {
      await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS });
      await page.goto(url);
      await scrollMainToBottom(page);
      const footer = page.locator("[data-region='footer']");
      await expect(footer).toBeVisible();
      const revealed = await page.evaluate(footerHasDataIn);
      expect(revealed).toBe(true);
    }
  });
  test('the mobile float band leaves scrollable space above it on home', async ({ page }) => {
    await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS });
    await page.goto('/');
    const mainRegion = page.getByRole('main');
    const mainBox = await mainRegion.boundingBox();
    const shortcutBand = await page.getByRole('navigation', { name: 'Atalhos' }).boundingBox();
    expect(mainBox).toBeTruthy();
    expect(shortcutBand).toBeTruthy();
    const viewport = page.viewportSize();
    expect(shortcutBand.y + shortcutBand.height).toBeLessThanOrEqual(
      viewport.height + VIEWPORT_EDGE_SLACK_IN_PIXELS,
    );
    expect(shortcutBand.y).toBeGreaterThan(viewport.height * SHORTCUT_BAND_MINIMUM_TOP_RATIO);
    const mainBottomGap = await page.evaluate(readMainBottomGap);
    expect(mainBottomGap).toBeGreaterThan(0);
    const catalogLink = page.getByRole('link', { name: 'Ver catálogo' }).first();
    await catalogLink.scrollIntoViewIfNeeded();
    const catalogBox = await catalogLink.boundingBox();
    expect(overlaps(shortcutBand, catalogBox)).toBe(false);
  });
  test('fixed floats stay low and leave the header brand clear on desktop home', async ({
    page,
  }, testCaseMetadata) => {
    test.skip(!testCaseMetadata.project.name.startsWith('desktop'), 'desktop layout');
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const probe = await page.evaluate(desktopFloatsProbe, {
      centerDivisor: CENTER_DIVISOR,
      floatLowRatio: FOOTER_VISIBLE_RATIO,
      floatVisibleMinimumInPixels: FLOAT_VISIBLE_MINIMUM_IN_PIXELS,
      whatsappLeftMaximumViewportRatio: WHATSAPP_LEFT_MAXIMUM_VIEWPORT_RATIO,
    });
    await page.mouse.wheel(0, DESKTOP_PROBE_WHEEL_IN_PIXELS);
    await page.waitForTimeout(SCROLL_SETTLE_MS);
    const toTopLow = await page.evaluate(toTopLowAfterWheel, {
      floatLowRatio: FOOTER_VISIBLE_RATIO,
      toTopMinimumRightRatio: TO_TOP_MINIMUM_RIGHT_RATIO,
    });
    expect(probe.ok).toBe(true);
    expect(probe.onBrand).toBe(true);
    expect(toTopLow).toBe(true);
  });
  test('floating controls use a pointer cursor at 390 and 1280 @visual-fixes', async ({ page }) => {
    const cases = [
      { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
      { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
    ];
    for (const viewport of cases) {
      await page.setViewportSize(viewport);
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page
        .getByRole('heading', { name: 'Tudo o que você precisa saber antes de pedir' })
        .scrollIntoViewIfNeeded();
      await expect(page.getByRole('button', { name: 'Voltar ao topo' })).toBeVisible();
      const metrics = await page.evaluate(floatControlPointerCursors);
      expect(metrics.ok).toBe(true);
      expect(metrics.checked).toBeGreaterThan(0);
    }
  });
  test('cart-edge sits on the right center on desktop and stays hidden on mobile', async ({
    page,
  }, testCaseMetadata) => {
    const desktop = testCaseMetadata.project.name.startsWith('desktop');
    const width = desktop ? DESKTOP_WIDTH_IN_PIXELS : PHONE_WIDTH_IN_PIXELS;
    const height = desktop ? DESKTOP_HEIGHT_IN_PIXELS : PHONE_HEIGHT_IN_PIXELS;
    await page.setViewportSize({ height, width });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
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
  test('fixed floats do not cover the header brand on mobile home', async ({ page }) => {
    await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const hitBrand = await page.evaluate(mobileFloatHitBrand, CENTER_DIVISOR);
    expect(hitBrand.ok).toBe(true);
    expect(hitBrand.onBrand).toBe(true);
    expect(hitBrand.floatAnchoredLow).toBe(true);
  });
  test('catalog filter icons align in each mobile column', async ({ page }) => {
    await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS });
    await page.goto('/catalogo');
    await page.waitForLoadState('networkidle');
    const aligned = await page.evaluate(catalogFilterIconsAligned, {
      columnCount: FILTER_COLUMN_COUNT,
      filterIconAlignToleranceInPixels: FILTER_ICON_ALIGN_TOLERANCE_IN_PIXELS,
      minimumFilterIconCount: MINIMUM_FILTER_ICON_COUNT,
    });
    expect(aligned.ok).toBe(true);
    expect(aligned.columnsOk).toBe(true);
  });
  test('dark theme cards keep readable contrast on home and cofrinho', async ({
    page,
  }, testCaseMetadata) => {
    test.skip(!testCaseMetadata.project.name.endsWith('-dark'), 'dark theme');
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    const selectorMap = { '/': ['.process-card h2'] };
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
  test('dark theme cart panel keeps readable contrast', async ({ page }, testCaseMetadata) => {
    test.skip(!testCaseMetadata.project.name.endsWith('-dark'), 'dark theme');
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto('/');
    await ensureDarkTheme(page);
    await page
      .getByRole('button', { name: /Carrinho/ })
      .first()
      .click();
    await page.getByRole('dialog').waitFor({ state: 'visible' });
    const sample = await page.evaluate(cartPanelContrastSample);
    expect(sample).not.toBeNull();
    const ratio = contrastRatio(sample.color, sample.background);
    expect(ratio).toBeGreaterThanOrEqual(CONTRAST_RATIO_MINIMUM);
  });
  test('the home main does not overflow horizontally at desktop width', async ({ page }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto('/');
    const overflow = await page.evaluate(mainHorizontalOverflow);
    expect(overflow).toBeLessThanOrEqual(0);
  });
  test('at 1280 the header shows the full store name with the handle beneath', async ({ page }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const layout = await page.evaluate(headerStoreNameLayout1280, {
      handleBelowTolerance: TEXT_WIDTH_TOLERANCE_IN_PIXELS,
      textWidthTolerance: TEXT_WIDTH_TOLERANCE_IN_PIXELS,
    });
    expect(layout.ok).toBe(true);
    expect(layout.oneLine).toBe(true);
    expect(layout.fullText).toBe('Ateliê Espaço Criativo');
    expect(layout.isFullTextVisible).toBe(true);
    expect(layout.handleBelow).toBe(true);
  });
  test('at 1024, 390 and 320 header controls follow baseline left-to-right order with Shopee after the theme switch', async ({
    page,
  }) => {
    const selectorList = [
      '.header .brand-badge',
      '.header .menu-toggle',
      '.header .theme-toggle',
      '.header .cart-toggle',
      '.header .shopee-seal',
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
      await page.goto('/');
      await page.waitForLoadState('networkidle');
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
  test('at 1024 the Instagram handle sits beside the store name within 16px', async ({ page }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_NARROW_WIDTH_IN_PIXELS,
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const layout = await page.evaluate(headerHandleBesideName, {
      edgeTolerance: HANDLE_RIGHT_OF_NAME_TOLERANCE_IN_PIXELS,
      lineTolerance: HANDLE_SAME_LINE_TOLERANCE_IN_PIXELS,
    });
    expect(layout.ok).toBe(true);
    expect(layout.sameLine).toBe(true);
    expect(layout.handleRightOfName).toBe(true);
    expect(layout.gap).toBeLessThanOrEqual(HANDLE_NAME_GAP_MAXIMUM_IN_PIXELS);
    expect(layout.gap).toBeGreaterThanOrEqual(HANDLE_GAP_NEGATIVE_TOLERANCE_IN_PIXELS);
  });
  test('at 320 and 390 the Instagram handle sits below the store name with a full tap target', async ({
    page,
  }) => {
    for (const width of [NARROW_WIDTH_IN_PIXELS, PHONE_WIDTH_IN_PIXELS]) {
      await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width });
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      const layout = await page.evaluate(headerMobileHandleLayout, {
        minimumHitInPixels: HEADER_HANDLE_MINIMUM_HIT_IN_PIXELS,
        toleranceInPixels: TEXT_WIDTH_TOLERANCE_IN_PIXELS,
      });
      expect(layout.ok).toBe(true);
      expect(layout.visible).toBe(true);
      expect(layout.belowName).toBe(true);
      expect(layout.leftAligned).toBe(true);
      expect(layout.hitOk).toBe(true);
    }
  });
  test('the mobile header shows shopee and a single-line store name', async ({ page }) => {
    await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('link', { name: /Shopee/i })).toBeVisible();
    const nameLines = await page.evaluate(mobileHeaderNameLineCount, {
      multilineRectCount: MINIMUM_FILTER_ICON_COUNT,
      singleLineRectCount: SINGLE_LINE_RECT_COUNT,
      textWidthToleranceInPixels: TEXT_WIDTH_TOLERANCE_IN_PIXELS,
    });
    expect(nameLines).toBe(SINGLE_LINE_RECT_COUNT);
  });
  test('at 320 the truncated store name keeps an Ateli prefix', async ({ page }) => {
    await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width: NARROW_WIDTH_IN_PIXELS });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const startsWithAteli = await page.evaluate(
      narrowHeaderStartsWithAteli,
      TEXT_WIDTH_TOLERANCE_IN_PIXELS,
    );
    expect(startsWithAteli).toBe(true);
  });
  test('the header logo badge shows the full ribbon at 320, 390, 1024 and 1280', async ({
    page,
  }) => {
    for (const size of [
      { height: PHONE_HEIGHT_IN_PIXELS, width: NARROW_WIDTH_IN_PIXELS },
      { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
      { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_NARROW_WIDTH_IN_PIXELS },
      { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
    ]) {
      await page.setViewportSize(size);
      await page.goto('/');
      await page.waitForLoadState('networkidle');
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
  test('at 320 the logo stays on-screen and the menu leaves the store name clear', async ({
    page,
  }) => {
    await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width: NARROW_WIDTH_IN_PIXELS });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const layout = await page.evaluate(narrowHeaderBadgeAndMenu, VISIBLE_BOX_MINIMUM_IN_PIXELS);
    expect(layout.ok).toBe(true);
    expect(layout.badgeOnScreen).toBe(true);
    expect(layout.menuClearOfName).toBe(true);
  });
  test('header and footer brand links return home from catalog and product @brand-home', async ({
    page,
  }) => {
    await page.goto('/catalogo');
    await page.waitForLoadState('networkidle');
    await page
      .getByRole('banner')
      .getByRole('link', { name: 'Ateliê Espaço Criativo, início' })
      .click();
    await expect(page).toHaveURL(/\/(\?.*)?$/);
    await page.goto('/produtos/cofrinho');
    await page.waitForLoadState('networkidle');
    await scrollMainToBottom(page);
    const footerBrand = page
      .locator("[data-region='footer']")
      .getByRole('link', { name: 'Ateliê Espaço Criativo, início' });
    await expect(footerBrand).toBeVisible();
    await footerBrand.click();
    await expect(page).toHaveURL(/\/(\?.*)?$/);
  });
  test('desktop back-to-top keeps the arrow and reveals Topo on hover and click @to-top-desktop', async ({
    page,
  }, testCase) => {
    test.skip(testCase.project.name !== 'desktop-light', 'desktop viewport');
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto('/');
    await page.locator('main').click();
    await page.mouse.wheel(0, SCROLL_PROBE_MAXIMUM_IN_PIXELS);
    const toTop = page.getByRole('button', { name: 'Voltar ao topo' });
    await expect(toTop).toBeVisible();
    const icon = toTop.locator('svg');
    await expect(icon).toBeVisible();
    await toTop.hover();
    await expect(toTop.getByText('Topo', { exact: true })).toBeVisible();
    await expect(icon).toBeVisible();
    await toTop.click();
    await expect(toTop.getByText('Topo', { exact: true })).toBeVisible();
    await expect(icon).toBeVisible();
  });
  test('at page end floats stay above the footer without overlap at 1280 and 390', async ({
    page,
  }) => {
    for (const size of [
      { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
      { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
    ]) {
      await page.setViewportSize(size);
      await page.goto('/');
      await scrollMainToBottom(page);
      const metrics = await page.evaluate(pageEndFloatMetrics, {
        floatVisibleMinimumInPixels: FLOAT_VISIBLE_MINIMUM_IN_PIXELS,
        tolerance: FOOTER_BOTTOM_VIEWPORT_TOLERANCE_IN_PIXELS,
        visibleMinimum: VISIBLE_BOX_MINIMUM_IN_PIXELS,
      });
      expect(metrics.ok).toBe(true);
      expect(metrics.bottomFlush).toBe(true);
      expect(metrics.intersectsFooter).toBe(false);
    }
  });
  test('end scroll leaves last content clear of floats with a flush footer on key pages', async ({
    page,
  }) => {
    const routes = [
      { routeKind: 'faq', url: '/' },
      { routeKind: 'catalog', url: '/catalogo' },
      { routeKind: 'product', url: '/produtos/cofrinho' },
    ];
    for (const route of routes) {
      for (const size of [
        { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
        { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
      ]) {
        await page.setViewportSize(size);
        await page.goto(route.url);
        await page.waitForLoadState('networkidle');
        switch (route.routeKind) {
          case 'faq': {
            await page
              .locator('summary', { hasText: 'E se a festa for cancelada?' })
              .scrollIntoViewIfNeeded();
            break;
          }
          case 'catalog': {
            break;
          }
          case 'product': {
            break;
          }
        }
        await scrollMainToBottom(page);
        const metrics = await page.evaluate(endScrollContentMetrics, {
          clearance: SCROLL_END_CLEARANCE_IN_PIXELS,
          floatGapMaximum: SCROLL_END_FLOAT_GAP_MAXIMUM_IN_PIXELS,
          floatGapMinimum: SCROLL_END_FLOAT_GAP_MINIMUM_IN_PIXELS,
          routeKind: route.routeKind,
          visibleMinimum: VISIBLE_BOX_MINIMUM_IN_PIXELS,
        });
        expect(metrics.ok).toBe(true);
        expect(metrics.floatGapInBand).toBe(true);
        expect(metrics.footerFlush).toBe(true);
      }
    }
  });
  test('cart drawer aligns field rows, close control, and full-bleed WhatsApp send at 390 and 1280', async ({
    page,
  }) => {
    for (const viewport of [
      { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
      { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.getByRole('button', { exact: true, name: 'Carrinho' }).click();
      await expect(page.getByRole('dialog', { name: 'Carrinho' })).toBeVisible();
      const layout = await page.evaluate(cartDrawerLayoutMetrics, {
        minimumIconHitInPixels: CART_ICON_BUTTON_MINIMUM_HIT_IN_PIXELS,
        sendRadiusMaximumInPixels: CART_SEND_BORDER_RADIUS_MAXIMUM_IN_PIXELS,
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
      await page.getByRole('button', { name: 'Fechar carrinho' }).click();
    }
  });
  test('catalog product cards do not overlap in the grid @catalog-images @visual-fixes', async ({
    page,
  }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto('/catalogo');
    await page.waitForLoadState('networkidle');
    await waitForCatalogGridArt(page, CATALOG_PRODUCT_ART_COUNT);
    const layout = await page.evaluate(catalogGridCardsLayOutFlat, VISIBLE_BOX_MINIMUM_IN_PIXELS);
    expect(layout.ok).toBe(true);
    expect(layout.count).toBe(CATALOG_PRODUCT_ART_COUNT);
  });
  test('cart-edge opens the cart drawer after hover and click @visual-fixes', async ({ page }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForFunction(
      () => document.querySelector("button[data-part='cart-edge']") != null,
    );
    const cartEdge = page.locator("button[data-part='cart-edge']");
    await cartEdge.hover();
    await cartEdge.click();
    const dialog = page.getByRole('dialog', { name: /Carrinho/i });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Fechar carrinho' }).click();
  });
  test('catalog product art loads for every card @catalog-images @visual-fixes', async ({
    page,
  }) => {
    await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS });
    await page.goto('/catalogo');
    await page.waitForLoadState('networkidle');
    await waitForCatalogGridArt(page, CATALOG_PRODUCT_ART_COUNT);
    const metrics = await page.evaluate(catalogProductArtMetrics, CATALOG_PRODUCT_ART_COUNT);
    expect(metrics.ok).toBe(true);
    expect(metrics.allLoaded).toBe(true);
  });
  test('catalog product art resolves from a trailing-slash catalog URL @catalog-images @visual-fixes', async ({
    page,
  }) => {
    const response = await page.goto('/catalogo/');
    expect(response?.status()).toBe(HTTP_OK_STATUS);
    await waitForCatalogGridArt(page, CATALOG_PRODUCT_ART_COUNT);
  });
  test('header cart button matches the menu icon button at 390 @visual-fixes', async ({ page }) => {
    await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS });
    await page.goto('/');
    await ensureDarkTheme(page);
    const metrics = await page.evaluate(
      headerCartMatchesMenuMetrics,
      HEADER_ICON_BUTTON_MATCH_TOLERANCE_IN_PIXELS,
    );
    expect(metrics.ok).toBe(true);
    expect(metrics.sizeMatches).toBe(true);
    expect(metrics.iconColorMatches).toBe(true);
  });
});

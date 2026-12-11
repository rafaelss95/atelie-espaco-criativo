const { test, expect } = require("@playwright/test");
const visualConstants = require("#site/tests/helpers/visual-fixes-constants.cjs");
const visualMetrics = require("#site/tests/helpers/visual-fixes-metrics.cjs");
const visualLayout = require("#site/tests/helpers/visual-fixes-layout.cjs");
const visualInteractions = require("#site/tests/helpers/visual-fixes-interactions.cjs");
test.describe("@visual-product-fixes", () => {
  test("product personalization default hides placeholder plate @visual-fixes", async ({
    page,
  }) => {
    const consoleErrors = [];
    page.on("console", (message) => {
      if (message.type() === "error") {
        consoleErrors.push(message.text());
      }
    });
    await page.goto("/produtos/cofrinho");
    await page.waitForSelector("svg.product-art-live");
    const metrics = await page.evaluate(visualMetrics.personalizationSvgPathMetrics);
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
        height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
        label: visualConstants.PHONE_WIDTH_IN_PIXELS,
        theme: "light",
        width: visualConstants.PHONE_WIDTH_IN_PIXELS,
      },
      {
        height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
        label: visualConstants.PHONE_WIDTH_IN_PIXELS,
        theme: "dark",
        width: visualConstants.PHONE_WIDTH_IN_PIXELS,
      },
      {
        height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
        label: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
        theme: "light",
        width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
      },
      {
        height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
        label: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
        theme: "dark",
        width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
      },
    ];
    for (const viewport of viewports) {
      await page.setViewportSize({
        height: viewport.height,
        width: viewport.width,
      });
      await page.goto("/produtos/cofrinho");
      await page.waitForSelector("svg.product-art-live");
      await (viewport.theme === "dark"
        ? visualInteractions.ensureDarkTheme(page)
        : visualInteractions.ensureLightTheme(page));
      await visualInteractions.personalizationPreviewStageScreenshot(
        page,
        `${PERSONALIZATION_PREVIEW_ARTIFACT_DIR}/personalization-preview-before-${viewport.label}-${viewport.theme}.png`,
      );
      await visualInteractions.fillPersonalizationPreviewExample(page);
      await visualInteractions.personalizationPreviewStageScreenshot(
        page,
        `${PERSONALIZATION_PREVIEW_ARTIFACT_DIR}/personalization-preview-after-${viewport.label}-${viewport.theme}.png`,
      );
      await visualInteractions.assertPersonalizationThemeLoop(
        page,
        visualConstants.PERSONALIZATION_PREVIEW_THEME_VALUES,
      );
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
    await page.goto("/produtos/cofrinho");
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
  test("visual batch screenshots for header, home, and catalog @visual-fixes", async ({ page }) => {
    const viewports = [
      {
        height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
        label: visualConstants.PHONE_WIDTH_IN_PIXELS,
        theme: "light",
        width: visualConstants.PHONE_WIDTH_IN_PIXELS,
      },
      {
        height: visualConstants.PHONE_HEIGHT_IN_PIXELS,
        label: visualConstants.PHONE_WIDTH_IN_PIXELS,
        theme: "dark",
        width: visualConstants.PHONE_WIDTH_IN_PIXELS,
      },
      {
        height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
        label: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
        theme: "light",
        width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
      },
      {
        height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
        label: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
        theme: "dark",
        width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
      },
    ];
    for (const viewport of viewports) {
      await page.setViewportSize({
        height: viewport.height,
        width: viewport.width,
      });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await (viewport.theme === "dark"
        ? visualInteractions.ensureDarkTheme(page)
        : visualInteractions.ensureLightTheme(page));
      await page.screenshot({
        path: `${VISUAL_BATCH_ARTIFACT_DIR}/visual-batch-home-after-${viewport.label}-${viewport.theme}.png`,
      });
      await page.goto("/catalogo");
      await page.waitForLoadState("networkidle");
      await waitForCatalogGridArt(page, visualConstants.CATALOG_PRODUCT_ART_COUNT);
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
      await page.waitForLoadState("networkidle");
      const layout = await page.evaluate(
        visualMetrics.shopeeSealIconLabelBaseline,
        visualConstants.SHOPEE_BASELINE_TOLERANCE_IN_PIXELS,
      );
      expect(layout.ok).toBe(true);
    }
  });
  test("catalog filter bar uses the surface token in light and dark @filter-surface", async ({
    page,
  }) => {
    await page.setViewportSize({
      height: visualConstants.DESKTOP_HEIGHT_IN_PIXELS,
      width: visualConstants.DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/catalogo");
    await visualInteractions.ensureLightTheme(page);
    let match = await page.evaluate(visualMetrics.catalogFilterBarSurfaceMatch);
    expect(match.ok).toBe(true);
    await visualInteractions.ensureDarkTheme(page);
    match = await page.evaluate(visualMetrics.catalogFilterBarSurfaceMatch);
    expect(match.ok).toBe(true);
  });
  test("catalog sticky filters keep opaque chrome at 1024, 390 and 320", async ({ page }) => {
    for (const width of [
      visualConstants.DESKTOP_NARROW_WIDTH_IN_PIXELS,
      visualConstants.PHONE_WIDTH_IN_PIXELS,
      visualConstants.NARROW_WIDTH_IN_PIXELS,
    ]) {
      await page.setViewportSize({ height: visualConstants.PHONE_HEIGHT_IN_PIXELS, width });
      await page.goto("/catalogo");
      await page.waitForLoadState("networkidle");
      const chrome = await page.evaluate(visualLayout.catalogFilterChrome);
      expect(chrome.ok).toBe(true);
      expect(chrome.sticky).toBe(true);
      expect(chrome.opaque).toBe(true);
      expect(chrome.borderWidth).toBeGreaterThan(0);
      expect(chrome.boxShadow).not.toBe("none");
    }
  });
});

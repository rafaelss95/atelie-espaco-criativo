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
const CATALOG_SCROLL_PROBE_IN_PIXELS = 600;
const TIP_HOST_HOVER_SETTLE_MS = 300;
const CART_EDGE_CENTER_TOLERANCE_IN_PIXELS = 16;
const VISIBLE_BOX_MINIMUM_IN_PIXELS = 2;
const HEADER_CONTROL_ORDER_TOLERANCE_IN_PIXELS = 4;
const HANDLE_NAME_GAP_MAX_IN_PIXELS = 16;
const SCROLL_END_CLEARANCE_IN_PIXELS = 4;
const SCROLL_END_FLOAT_GAP_MAX_IN_PIXELS = 48;
const SCROLL_END_FLOAT_GAP_MIN_IN_PIXELS = 8;
const WCAG_CONTRAST_BIAS = 0.05;
const WCAG_GAMMA_BASE = 1.055;
const WCAG_GAMMA_BIAS = 0.055;
const WCAG_GAMMA_EXPONENT = 2.4;
const WCAG_LINEAR_DIVISOR = 12.92;
const WCAG_LINEAR_THRESHOLD = 0.03928;
const WCAG_LUMINANCE_BLUE = 0.0722;
const WCAG_LUMINANCE_GREEN = 0.7152;
const WCAG_LUMINANCE_RED = 0.2126;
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

async function ensureDarkTheme(page) {
  const toggle = page.getByRole("switch", { name: /Modo/ });
  if ((await toggle.getAttribute("aria-label")) === "Modo claro") {
    await toggle.click();
  }
}

async function scrollMainToBottom(page) {
  await page.locator("main").focus();
  for (let attempt = 0; attempt < 6; attempt += 1) {
    await page.evaluate(() => {
      const main = document.querySelector("main");
      if (main) {
        main.scrollTop = main.scrollHeight;
      }
    });
    await page.keyboard.press("End");
    await page.waitForTimeout(SCROLL_SETTLE_MS);
    const ready = await page.evaluate((tolerance) => {
      const footer = document.querySelector(".footer");
      if (!footer?.hasAttribute("data-in")) {
        return false;
      }
      const footerRect = footer.getBoundingClientRect();
      return Math.abs(footerRect.bottom - window.innerHeight) <= tolerance;
    }, FOOTER_BOTTOM_VIEWPORT_TOLERANCE_IN_PIXELS);
    if (ready) {
      return;
    }
  }
  await page.waitForFunction((tolerance) => {
    const footer = document.querySelector(".footer");
    if (!footer?.hasAttribute("data-in")) {
      return false;
    }
    const footerRect = footer.getBoundingClientRect();
    return Math.abs(footerRect.bottom - window.innerHeight) <= tolerance;
  }, FOOTER_BOTTOM_VIEWPORT_TOLERANCE_IN_PIXELS);
}

test.describe("@visual-fixes", () => {
  test("footer store name stays on one line at 390px", async ({ page }) => {
    await page.setViewportSize({
      height: PHONE_HEIGHT_IN_PIXELS,
      width: PHONE_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    const singleLine = await page.evaluate(() => {
      const label = document.querySelector(".footer .brand > span:last-child");
      if (!label) {
        return false;
      }
      return label.getClientRects().length <= 1;
    });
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
    const instagramLink = page.locator(".footer-social a").first();
    await instagramLink.hover();
    await page.waitForTimeout(TIP_HOST_HOVER_SETTLE_MS);
    const placement = await page.evaluate((clearanceTolerance) => {
      const tip = [...document.querySelectorAll(".fixed-tip")].find(
        (node) => !node.hidden && node.hasAttribute("data-in"),
      );
      const storeName = document.querySelector(".footer .brand > span:last-child");
      if (!tip || !storeName) {
        return { ok: false };
      }
      const tipRect = tip.getBoundingClientRect();
      const nameRect = storeName.getBoundingClientRect();
      const overlaps = !(
        tipRect.right < nameRect.left ||
        tipRect.left > nameRect.right ||
        tipRect.bottom < nameRect.top ||
        tipRect.top > nameRect.bottom
      );
      return {
        bottom: tip.dataset.position === "bottom",
        ok: !overlaps && tip.dataset.position === "bottom",
        tipBelowName: tipRect.top >= nameRect.bottom - clearanceTolerance,
      };
    }, HEADER_CLEARANCE_TOLERANCE_IN_PIXELS);
    expect(placement.ok).toBe(true);
    expect(placement.bottom).toBe(true);
    expect(placement.tipBelowName).toBe(true);
  });
  test("product spec labels keep a space after the colon", async ({ page }) => {
    await page.goto("/produtos/cofrinho.html");
    const labelsSpaced = await page.evaluate(() => {
      const items = [...document.querySelectorAll(".product-specs li")];
      if (items.length < 1) {
        return false;
      }
      const colonGluePattern = /\p{L}:[^\s]/u;
      return items.every((item) => !colonGluePattern.test(item.textContent || ""));
    });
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
    await page.evaluate((scrollOffset) => {
      const main = document.querySelector("main");
      if (main) {
        main.scrollTop = scrollOffset;
      }
    }, CATALOG_SCROLL_PROBE_IN_PIXELS);
    await page.waitForTimeout(SCROLL_SETTLE_MS);
    const clearsHeader = await page.evaluate((tolerance) => {
      const header = document.querySelector(".header");
      const filterBar = document.querySelector(".filter-bar");
      const thumb = document.querySelector(".product-thumb");
      if (!header || !filterBar || !thumb) {
        return false;
      }
      const headerBottom = header.getBoundingClientRect().bottom;
      const filterTop = filterBar.getBoundingClientRect().top;
      const thumbTop = thumb.getBoundingClientRect().top;
      return (
        filterTop >= headerBottom - tolerance && thumbTop >= headerBottom - tolerance
      );
    }, HEADER_CLEARANCE_TOLERANCE_IN_PIXELS);
    expect(clearsHeader).toBe(true);
  });
  test("dark theme header toggle capsule keeps readable contrast", async ({ page }, testInformation) => {
    test.skip(!testInformation.project.name.endsWith("-dark"), "dark theme");
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await ensureDarkTheme(page);
    const sample = await page.evaluate(() => {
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
    });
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
      const metrics = await page.evaluate(() => {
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
      });
      expect(metrics).not.toBeNull();
      expect(
        Math.abs(metrics.footerWidth - metrics.viewportWidth),
      ).toBeLessThanOrEqual(FOOTER_VIEWPORT_WIDTH_TOLERANCE_IN_PIXELS);
      expect(Math.abs(metrics.footerLeft)).toBeLessThanOrEqual(
        FOOTER_VIEWPORT_EDGE_TOLERANCE_IN_PIXELS,
      );
      expect(metrics.sloganVisible).toBe(true);
      expect(metrics.copyrightVisible).toBe(true);
    }
  });
  test("catalog card titles stay below the fixed header when scrolled into view", async ({ page }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/catalogo.html");
    await page.waitForLoadState("networkidle");
    const title = page
      .locator(".products-grid .product-body h2")
      .filter({ hasText: /Kit Festa Luxo 3D/i })
      .first();
    await title.scrollIntoViewIfNeeded();
    await page.waitForTimeout(SCROLL_SETTLE_MS);
    const clearsHeader = await page.evaluate(() => {
      const heading = [...document.querySelectorAll(".products-grid .product-body h2")].find(
        (node) => node.textContent?.includes("Kit Festa Luxo 3D"),
      );
      const header = document.querySelector(".header");
      if (!heading || !header) {
        return false;
      }
      const headerBottom = header.getBoundingClientRect().bottom;
      const titleTop = heading.getBoundingClientRect().top;
      return titleTop >= headerBottom - 2;
    });
    expect(clearsHeader).toBe(true);
  });
  test("composer WhatsApp tool shows icon and label in the toolbar grid", async ({ page }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const tool = page.locator('.composer-tools a.tool[data-kind="whatsapp"]');
    await expect(tool).toBeVisible();
    await expect(tool).toContainText("Pedir no WhatsApp");
    const fillsCell = await page.evaluate(() => {
      const link = document.querySelector('.composer-tools a.tool[data-kind="whatsapp"]');
      const host = link?.closest(".disabled-tooltip");
      if (!link || !host) {
        return false;
      }
      const hostRect = host.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      return Math.abs(hostRect.width - linkRect.width) <= 2;
    });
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
      const revealed = await page.evaluate(() => {
        const footerNode = document.querySelector(".footer");
        return Boolean(footerNode?.hasAttribute("data-in"));
      });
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
    expect(shortcutBand.y + shortcutBand.height).toBeLessThanOrEqual(viewport.height + 1);
    expect(shortcutBand.y).toBeGreaterThan(viewport.height * 0.55);
    const mainBottomGap = await page.evaluate(() => {
      const main = document.querySelector("main");
      if (!main) {
        return 0;
      }
      return parseFloat(getComputedStyle(main).bottom);
    });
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
    const probe = await page.evaluate(() => {
      const brand = document.querySelector(".header .brand");
      const floats = [
        ...document.querySelectorAll(".whatsapp-float, .to-top, .float-navigation"),
      ];
      if (!brand) {
        return { ok: false, reason: "missing brand" };
      }
      const brandRect = brand.getBoundingClientRect();
      const pointX = brandRect.left + brandRect.width / 2;
      const pointY = brandRect.top + brandRect.height / 2;
      const topElement = document.elementFromPoint(pointX, pointY);
      const onBrand = Boolean(topElement && brand.contains(topElement));
      const viewportHeight = window.innerHeight;
      const anchorsLow = floats.every((node) => {
        const rect = node.getBoundingClientRect();
        if (rect.height < 1 && rect.width < 1) {
          return true;
        }
        return rect.top > viewportHeight * 0.45;
      });
      const whatsapp = document.querySelector(
        ".float-navigation .whatsapp-float, body > .whatsapp-float",
      );
      const whatsappRect = whatsapp?.getBoundingClientRect();
      const whatsappLeft = Boolean(
        whatsappRect && whatsappRect.left < window.innerWidth * 0.35,
      );
      return {
        anchorsLow,
        ok: onBrand && anchorsLow && whatsappLeft,
        onBrand,
        whatsappLeft,
      };
    });
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(SCROLL_SETTLE_MS);
    const toTopLow = await page.evaluate(() => {
      const toTop = document.querySelector(".to-top");
      if (!toTop || toTop.hidden) {
        return true;
      }
      const rect = toTop.getBoundingClientRect();
      return rect.top > window.innerHeight * 0.45 && rect.right > window.innerWidth * 0.7;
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
    const placement = await page.evaluate((toleranceInPixels) => {
      const cartEdge = document.querySelector(".cart-edge");
      if (!cartEdge) {
        return { missing: true };
      }
      const style = getComputedStyle(cartEdge);
      const hidden =
        cartEdge.hidden || style.display === "none" || style.visibility === "hidden";
      if (hidden) {
        return { hidden: true };
      }
      const rect = cartEdge.getBoundingClientRect();
      const viewportCenterY = window.innerHeight / 2;
      const centerY = rect.top + rect.height / 2;
      return {
        centerAligned: Math.abs(centerY - viewportCenterY) <= toleranceInPixels,
        hidden: false,
        rightAligned: Math.abs(rect.right - window.innerWidth) <= toleranceInPixels,
      };
    }, CART_EDGE_CENTER_TOLERANCE_IN_PIXELS);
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
    const hitBrand = await page.evaluate(() => {
      const brand = document.querySelector(".header .brand");
      const floatShortcuts = document.querySelector(".float-navigation");
      const main = document.querySelector("main");
      if (!brand || !floatShortcuts || !main) {
        return { ok: false, reason: "missing nodes" };
      }
      const brandRect = brand.getBoundingClientRect();
      const pointX = brandRect.left + brandRect.width / 2;
      const pointY = brandRect.top + brandRect.height / 2;
      const topElement = document.elementFromPoint(pointX, pointY);
      const onBrand = Boolean(topElement && brand.contains(topElement));
      const floatRect = floatShortcuts.getBoundingClientRect();
      const mainRect = main.getBoundingClientRect();
      const floatAnchoredLow = floatRect.top > mainRect.height / 2;
      const floatStyle = getComputedStyle(floatShortcuts);
      return {
        bottom: floatStyle.bottom,
        floatAnchoredLow,
        ok: onBrand && floatAnchoredLow,
        onBrand,
        top: floatStyle.top,
      };
    });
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
    const aligned = await page.evaluate(() => {
      const chips = [...document.querySelectorAll(".filter-bar .filter-chip")];
      const icons = chips
        .map((chip) => chip.querySelector(".filter-chip-icon"))
        .filter(Boolean);
      if (icons.length < 2) {
        return { ok: false, reason: "not enough icons" };
      }
      const columnBuckets = [[], []];
      for (const icon of icons) {
        const column = icon.getBoundingClientRect().left < window.innerWidth / 2 ? 0 : 1;
        columnBuckets[column].push(icon.getBoundingClientRect().left);
      }
      const tolerance = 1;
      const columnsOk = columnBuckets.every((values) => {
        if (values.length < 2) {
          return true;
        }
        const first = values[0];
        return values.every((value) => Math.abs(value - first) <= tolerance);
      });
      return { columnsOk, columnBuckets, ok: columnsOk };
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
      const samples = await page.evaluate((targets) => {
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
      }, selectors);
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
    await page.getByRole("button", { name: /Carrinho/ }).first().click();
    await page.getByRole("dialog").waitFor({ state: "visible" });
    const sample = await page.evaluate(() => {
      const dialog = document.querySelector('[role="dialog"]');
      const title = dialog?.querySelector(".cart-head h2");
      if (!title || !dialog) {
        return null;
      }
      return {
        background: getComputedStyle(dialog).backgroundColor,
        color: getComputedStyle(title).color,
      };
    });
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
    const contained = await page.evaluate(() => {
      const card = document.querySelector(".theme-choices label.sticker");
      if (!card) {
        return false;
      }
      const style = getComputedStyle(card);
      return style.overflow === "hidden" && style.isolation === "isolate";
    });
    expect(contained).toBe(true);
  });
  test("the home main does not overflow horizontally at desktop width", async ({ page }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    const overflow = await page.evaluate(() => {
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
    });
    expect(overflow).toBeLessThanOrEqual(0);
  });
  test("at 1280 the header shows the full store name with the handle beneath", async ({ page }) => {
    await page.setViewportSize({ height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const layout = await page.evaluate(() => {
      const label = document.querySelector(".header .brand > span:last-child");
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
        handleBelow: handleRect.top >= nameRect.bottom - 1,
        noEllipsis:
          style.textOverflow !== "ellipsis" && label.scrollWidth <= label.clientWidth + 1,
        ok: true,
        oneLine: label.getClientRects().length === 1,
      };
    });
    expect(layout.ok).toBe(true);
    expect(layout.oneLine).toBe(true);
    expect(layout.fullText).toBe("Ateliê Espaço Criativo");
    expect(layout.noEllipsis).toBe(true);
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
      const height = width <= NARROW_WIDTH_IN_PIXELS ? PHONE_HEIGHT_IN_PIXELS : DESKTOP_HEIGHT_IN_PIXELS;
      await page.setViewportSize({ height, width });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      const layout = await page.evaluate(
        ({ controls, orderTolerance, visibleMinimum }) => {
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
              centerX: rect.left + rect.width / 2,
              left: rect.left,
              right: rect.right,
              top: rect.top,
            };
          }
          function rectsOverlap(first, second) {
            const overlapWidth = Math.min(first.right, second.right) - Math.max(first.left, second.left);
            const overlapHeight =
              Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top);
            return overlapWidth > visibleMinimum && overlapHeight > visibleMinimum;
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
          const anchors = [
            brandBadge,
            ...controlBoxes,
          ].map((box) => box.centerX);
          const orderOk = anchors.every(
            (value, index) => index === 0 || value > anchors[index - 1] - orderTolerance,
          );
          const contentRight = Math.max(
            brandBadge.right,
            Math.min(brand.right, lockupBox.right),
            handleBox ? Math.min(handleBox.right, lockupBox.right) : lockupBox.right,
          );
          const controlsClearLogo = controlBoxes.every(
            (box) => box.left >= contentRight - orderTolerance,
          );
          const nameBox = measure(".header .brand > span:last-child");
          const nameRight = nameBox
            ? Math.min(nameBox.right, lockupBox.right)
            : lockupBox.right;
          const nameClear = controlBoxes.every((box) => box.left >= nameRight - orderTolerance);
          const handle = document.querySelector(".header .brand-handle");
          let handleOk = true;
          if (handle) {
            const handleStyle = getComputedStyle(handle);
            if (handleStyle.display !== "none" && !handle.hidden) {
              const handleText = (handle.textContent || "").trim();
              const notClipped =
                handle.scrollWidth <= handle.clientWidth + 1 || handleText.endsWith("__");
              handleOk = notClipped;
            }
          }
          return {
            controlsClearLogo,
            handleOk,
            nameClear,
            ok: true,
            orderOk,
          };
        },
        {
          controls: selectorList,
          orderTolerance: HEADER_CONTROL_ORDER_TOLERANCE_IN_PIXELS,
          visibleMinimum: VISIBLE_BOX_MINIMUM_IN_PIXELS,
        },
      );
      expect(layout.ok).toBe(true);
      expect(layout.orderOk).toBe(true);
      expect(layout.controlsClearLogo).toBe(true);
      expect(layout.nameClear).toBe(true);
      expect(layout.handleOk).toBe(true);
    }
  });
  test("at 1024 the Instagram handle sits beside the store name within 16px", async ({ page }) => {
    await page.setViewportSize({
      height: DESKTOP_HEIGHT_IN_PIXELS,
      width: DESKTOP_NARROW_WIDTH_IN_PIXELS,
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const layout = await page.evaluate(() => {
      const name = document.querySelector(".header .brand > span:last-child");
      const handle = document.querySelector(".header .brand-handle");
      if (!name || !handle) {
        return { ok: false };
      }
      const nameRect = name.getBoundingClientRect();
      const handleRect = handle.getBoundingClientRect();
      const lineTolerance = 6;
      return {
        gap: handleRect.left - nameRect.right,
        handleRightOfName: handleRect.left >= nameRect.right - 2,
        ok: true,
        sameLine: Math.abs(handleRect.top - nameRect.top) <= lineTolerance,
      };
    }, HANDLE_NAME_GAP_MAX_IN_PIXELS);
    expect(layout.ok).toBe(true);
    expect(layout.sameLine).toBe(true);
    expect(layout.handleRightOfName).toBe(true);
    expect(layout.gap).toBeLessThanOrEqual(HANDLE_NAME_GAP_MAX_IN_PIXELS);
    expect(layout.gap).toBeGreaterThanOrEqual(-2);
  });
  test("the mobile header shows shopee and a single-line store name", async ({ page }) => {
    await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator(".header .shopee-seal")).toBeVisible();
    const nameLines = await page.evaluate(() => {
      const label = document.querySelector(".header .brand > span:last-child");
      if (!label) {
        return 0;
      }
      return label.getClientRects().length;
    });
    expect(nameLines).toBe(1);
  });
  test("at 320 the truncated store name keeps an Ateli prefix", async ({ page }) => {
    await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width: NARROW_WIDTH_IN_PIXELS });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const startsWithAteli = await page.evaluate(async () => {
      await document.fonts.ready;
      const brand = document.querySelector(".header .brand");
      const label = brand?.querySelector("span:last-child");
      if (!brand || !label) {
        return false;
      }
      const style = getComputedStyle(label);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        return false;
      }
      ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const fullText = (label.textContent || "").trim();
      const availableWidth = brand.clientWidth;
      let visibleCharacters = fullText.length;
      if (label.scrollWidth > availableWidth + 1) {
        visibleCharacters = 0;
        for (let length = 1; length <= fullText.length; length += 1) {
          const probe = `${fullText.slice(0, length)}…`;
          if (ctx.measureText(probe).width <= availableWidth) {
            visibleCharacters = length;
          } else {
            break;
          }
        }
      }
      return fullText.slice(0, visibleCharacters).startsWith("Ateli");
    });
    expect(startsWithAteli).toBe(true);
  });
  test("at 320 the logo stays on-screen and the menu leaves the store name clear", async ({ page }) => {
    await page.setViewportSize({ height: PHONE_HEIGHT_IN_PIXELS, width: NARROW_WIDTH_IN_PIXELS });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const layout = await page.evaluate((visibleMinimum) => {
      const badge = document.querySelector(".header .brand-badge");
      const name = document.querySelector(".header .brand > span:last-child");
      const menu = document.querySelector(".header .menu-toggle");
      if (!badge || !name || !menu) {
        return { ok: false };
      }
      const badgeRect = badge.getBoundingClientRect();
      const nameRect = name.getBoundingClientRect();
      const menuRect = menu.getBoundingClientRect();
      const overlapWidth = Math.min(nameRect.right, menuRect.right) - Math.max(nameRect.left, menuRect.left);
      const overlapHeight =
        Math.min(nameRect.bottom, menuRect.bottom) - Math.max(nameRect.top, menuRect.top);
      return {
        badgeOnScreen: badgeRect.left >= 0,
        menuClearOfName: !(overlapWidth > visibleMinimum && overlapHeight > visibleMinimum),
        ok: true,
      };
    }, VISIBLE_BOX_MINIMUM_IN_PIXELS);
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
      const metrics = await page.evaluate(
        ({ tolerance, visibleMinimum }) => {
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
              rect.width > 1 &&
              rect.height > 1 &&
              style.visibility !== "hidden" &&
              style.display !== "none" &&
              !node.hidden
            );
          });
          const intersectsFooter = floats.some((node) => {
            const rect = node.getBoundingClientRect();
            const width =
              Math.min(footerRect.right, rect.right) - Math.max(footerRect.left, rect.left);
            const height =
              Math.min(footerRect.bottom, rect.bottom) - Math.max(footerRect.top, rect.top);
            return width > visibleMinimum && height > visibleMinimum;
          });
          return {
            bottomFlush: bottomGap <= tolerance,
            intersectsFooter,
            ok: true,
          };
        },
        {
          tolerance: FOOTER_BOTTOM_VIEWPORT_TOLERANCE_IN_PIXELS,
          visibleMinimum: VISIBLE_BOX_MINIMUM_IN_PIXELS,
        },
      );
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
        if (route.routeKind === "faq") {
          await page
            .locator("summary", { hasText: "E se a festa for cancelada?" })
            .scrollIntoViewIfNeeded();
        }
        await scrollMainToBottom(page);
        const metrics = await page.evaluate(
          ({
            clearance,
            floatGapMaximum,
            floatGapMinimum,
            phoneWidth,
            routeKind,
            viewportWidth,
            visibleMinimum,
          }) => {
            const main = document.querySelector("main");
            const footer = document.querySelector(".footer");
            if (!main || !footer) {
              return { ok: false };
            }
            let lastNode = main.lastElementChild;
            if (routeKind === "faq") {
              const summaries = [...main.querySelectorAll("summary")];
              const targetSummary = summaries.find((node) =>
                node.textContent?.includes("E se a festa for cancelada?"),
              );
              lastNode = targetSummary?.closest("section") ?? targetSummary;
            } else if (routeKind === "catalog") {
              lastNode = main.querySelector(".products-section") ?? lastNode;
            } else if (routeKind === "product") {
              lastNode = main.querySelector(".product-detail") ?? lastNode;
            }
            if (!lastNode) {
              return { ok: false };
            }
            const lastRect = lastNode.getBoundingClientRect();
            const floatSelectors =
              ".whatsapp-float, .to-top, .float-catalog-call-to-action, .float-navigation";
            const floatTops = [...document.querySelectorAll(floatSelectors)]
              .filter((node) => {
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
              })
              .map((node) => node.getBoundingClientRect().top);
            const highestFloat = floatTops.length ? Math.min(...floatTops) : window.innerHeight;
            const footerRect = footer.getBoundingClientRect();
            const contentToFloatGap = highestFloat - lastRect.bottom;
            return {
              contentToFloatGap,
              floatGapInBand:
                contentToFloatGap >= floatGapMinimum && contentToFloatGap <= floatGapMaximum,
              footerFlush: Math.abs(footerRect.bottom - window.innerHeight) <= clearance,
              ok: true,
            };
          },
          {
            clearance: SCROLL_END_CLEARANCE_IN_PIXELS,
            floatGapMaximum: SCROLL_END_FLOAT_GAP_MAX_IN_PIXELS,
            floatGapMinimum: SCROLL_END_FLOAT_GAP_MIN_IN_PIXELS,
            phoneWidth: PHONE_WIDTH_IN_PIXELS,
            routeKind: route.routeKind,
            viewportWidth: size.width,
            visibleMinimum: VISIBLE_BOX_MINIMUM_IN_PIXELS,
          },
        );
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
      const chrome = await page.evaluate(() => {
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
      });
      expect(chrome.ok).toBe(true);
      expect(chrome.sticky).toBe(true);
      expect(chrome.opaque).toBe(true);
      expect(chrome.borderWidth).toBeGreaterThan(0);
      expect(chrome.boxShadow).not.toBe("none");
    }
  });
});

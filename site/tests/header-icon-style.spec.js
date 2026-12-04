const { test, expect } = require("@playwright/test");
const BOX_TOLERANCE_IN_PIXELS = 1;
const CENTER_DIVISOR = 2;
const HOVER_SETTLE_IN_MILLISECONDS = 400;
const POINTER_RESET_SETTLE_IN_MILLISECONDS = 300;
const CENTER_TOLERANCE_IN_PIXELS = 1;
const DESKTOP_WIDTH_IN_PIXELS = 1280;
const EXPECTED_HEADER_ICON_COUNT = 3;
const PAGE_PATHS = ["/", "/catalogo.html"];
const PHONE_WIDTH_IN_PIXELS = 390;
const SHOPEE_TOKEN = "--color-shopee";
const THEME_MODES = ["dark", "light"];
const VIEWPORT_HEIGHT_IN_PIXELS = 800;
const WHATSAPP_ICON_TOKEN = "--color-whatsapp-icon";

async function openPage(page, path, mode, width) {
  await page.setViewportSize({ height: VIEWPORT_HEIGHT_IN_PIXELS, width });
  await page.addInitScript((theme) => {
    localStorage.setItem("atelie-theme", theme);
  }, mode);
  await page.goto(path);
}

async function readHeaderIcons(page) {
  return page.evaluate(
    ({ centerDivisor, shopeeToken, whatsappIconToken }) => {
      const probe = document.createElement("span");
      document.body.append(probe);
      const tokenColor = (token) => {
        probe.style.color = `var(${token})`;
        return getComputedStyle(probe).color;
      };
      const icons = [...document.querySelectorAll(".header .header-actions .header-icon-button")]
        .filter((element) => element.getBoundingClientRect().width > 0)
        .map((element) => {
          const rect = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          const svg = element.querySelector("svg");
          const svgRect = svg.getBoundingClientRect();
          const shapes = [...svg.querySelectorAll("circle, path")];
          let kind = "cart";
          if (element.matches(".shopee-seal")) {
            kind = "shopee";
          } else if (element.matches(".whatsapp-order-icon")) {
            kind = "whatsapp";
          }
          return {
            background: style.backgroundColor,
            box: { height: rect.height, width: rect.width },
            centerY: (rect.top + rect.bottom) / centerDivisor,
            fills: shapes.map((shape) => getComputedStyle(shape).fill),
            kind,
            radius: style.borderRadius,
            shadow: style.boxShadow,
            strokeColors: shapes.map((shape) => getComputedStyle(shape).stroke),
            strokeWidths: shapes.map((shape) => getComputedStyle(shape).strokeWidth),
            svg: { height: svgRect.height, width: svgRect.width },
          };
        });
      const result = {
        icons,
        shopee: tokenColor(shopeeToken),
        whatsappIcon: tokenColor(whatsappIconToken),
      };
      probe.remove();
      return result;
    },
    {
      centerDivisor: CENTER_DIVISOR,
      shopeeToken: SHOPEE_TOKEN,
      whatsappIconToken: WHATSAPP_ICON_TOKEN,
    },
  );
}

async function readHoverStyle(page, kind) {
  const selector = {
    cart: ".header .header-actions .cart-toggle",
    shopee: ".header .header-actions .shopee-seal",
    whatsapp: ".header .header-actions .whatsapp-order-icon",
  }[kind];
  await page.hover(selector);
  await page.waitForTimeout(HOVER_SETTLE_IN_MILLISECONDS);
  const style = await page.evaluate((target) => {
    const element = document.querySelector(target);
    const computed = getComputedStyle(element);
    const glyph = getComputedStyle(element.querySelector("svg"));
    return {
      background: computed.backgroundColor,
      border: `${computed.borderTopWidth} ${computed.borderTopStyle}`,
      outline: `${computed.outlineWidth} ${computed.outlineStyle}`,
      radius: computed.borderRadius,
      shadow: computed.boxShadow,
      svgOpacity: glyph.opacity,
      svgTransform: glyph.transform,
    };
  }, selector);
  await page.mouse.move(0, 0);
  await page.waitForTimeout(POINTER_RESET_SETTLE_IN_MILLISECONDS);
  return style;
}

for (const path of PAGE_PATHS) {
  for (const mode of THEME_MODES) {
    test(`header cart, Shopee and WhatsApp share the outline icon style on ${path} in ${mode} mode`, async ({
      page,
    }, information) => {
      test.skip(information.project.name.startsWith("mobile"), "desktop header shows WhatsApp");
      await openPage(page, path, mode, DESKTOP_WIDTH_IN_PIXELS);
      const data = await readHeaderIcons(page);
      expect(data.icons).toHaveLength(EXPECTED_HEADER_ICON_COUNT);
      const [reference] = data.icons;
      for (const icon of data.icons) {
        const label = `${path} ${mode} ${icon.kind}`;
        expect(Math.abs(icon.box.width - reference.box.width), label).toBeLessThanOrEqual(
          BOX_TOLERANCE_IN_PIXELS,
        );
        expect(Math.abs(icon.box.height - reference.box.height), label).toBeLessThanOrEqual(
          BOX_TOLERANCE_IN_PIXELS,
        );
        expect(Math.abs(icon.svg.width - reference.svg.width), label).toBeLessThanOrEqual(
          BOX_TOLERANCE_IN_PIXELS,
        );
        expect(Math.abs(icon.svg.height - reference.svg.height), label).toBeLessThanOrEqual(
          BOX_TOLERANCE_IN_PIXELS,
        );
        expect(Math.abs(icon.centerY - reference.centerY), label).toBeLessThanOrEqual(
          CENTER_TOLERANCE_IN_PIXELS,
        );
        expect(icon.radius, label).toBe(reference.radius);
        expect(icon.background, label).toBe("rgba(0, 0, 0, 0)");
        expect(icon.shadow, label).toBe("none");
        expect(icon.strokeWidths.length, label).toBeGreaterThan(0);
        for (const strokeWidth of icon.strokeWidths) {
          expect(strokeWidth, label).toBe(reference.strokeWidths[0]);
        }
        for (const fill of icon.fills) {
          expect(fill, label).toBe("none");
        }
      }
      const shopee = data.icons.find((icon) => icon.kind === "shopee");
      const whatsapp = data.icons.find((icon) => icon.kind === "whatsapp");
      for (const stroke of shopee.strokeColors) {
        expect(stroke, `${path} ${mode} shopee stroke`).toBe(data.shopee);
      }
      for (const stroke of whatsapp.strokeColors) {
        expect(stroke, `${path} ${mode} whatsapp stroke`).toBe(data.whatsappIcon);
      }
    });

    test(`header cart, Shopee and WhatsApp share the hover style on ${path} in ${mode} mode`, async ({
      page,
    }, information) => {
      test.skip(information.project.name.startsWith("mobile"), "desktop header shows WhatsApp");
      await openPage(page, path, mode, DESKTOP_WIDTH_IN_PIXELS);
      const cart = await readHoverStyle(page, "cart");
      const shopee = await readHoverStyle(page, "shopee");
      const whatsapp = await readHoverStyle(page, "whatsapp");
      expect(shopee, `${path} ${mode} shopee hover`).toEqual(cart);
      expect(whatsapp, `${path} ${mode} whatsapp hover`).toEqual(cart);
      expect(cart.background, `${path} ${mode} hover background`).not.toBe("rgba(0, 0, 0, 0)");
      expect(cart.svgOpacity, `${path} ${mode} hover glyph opacity`).toBe("1");
      expect(cart.svgTransform, `${path} ${mode} hover glyph transform`).toBe("none");
    });
  }
}

test("the mobile header keeps the outline Shopee and cart icons the same size", async ({
  page,
}, information) => {
  test.skip(!information.project.name.startsWith("mobile"), "mobile header only");
  for (const mode of THEME_MODES) {
    await openPage(page, "/", mode, PHONE_WIDTH_IN_PIXELS);
    const data = await readHeaderIcons(page);
    const cart = data.icons.find((icon) => icon.kind === "cart");
    const shopee = data.icons.find((icon) => icon.kind === "shopee");
    expect(Math.abs(cart.box.width - shopee.box.width), mode).toBeLessThanOrEqual(
      BOX_TOLERANCE_IN_PIXELS,
    );
    expect(Math.abs(cart.box.height - shopee.box.height), mode).toBeLessThanOrEqual(
      BOX_TOLERANCE_IN_PIXELS,
    );
    for (const fill of shopee.fills) {
      expect(fill, mode).toBe("none");
    }
  }
});

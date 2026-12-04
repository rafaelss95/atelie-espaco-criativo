const { AxeBuilder } = require("@axe-core/playwright");
const { test, expect } = require("@playwright/test");
const EXPECTED_HEADER_ICON_COUNT = 3;
const ACCENT_TOKEN = "--color-accent";
const HEADER_TOKEN = "--color-header";
const SHOPEE_TOKEN = "--color-shopee";
const WHATSAPP_ICON_TOKEN = "--color-whatsapp-icon";
const WHATSAPP_TOKEN = "--color-whatsapp";
const WHITE_TOKEN = "--color-fixed-white";
const THEME_MODES = ["dark", "light"];

async function openHomeInTheme(page, mode) {
  await page.addInitScript((theme) => {
    localStorage.setItem("atelie-theme", theme);
  }, mode);
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
}

async function readIconColors(page) {
  return page.evaluate(
    ({ accentToken, headerToken, shopeeToken, whatsappIconToken, whatsappToken, whiteToken }) => {
      const probe = document.createElement("span");
      document.body.append(probe);
      const tokenColor = (token) => {
        probe.style.color = `var(${token})`;
        return getComputedStyle(probe).color;
      };
      const headerBackground = getComputedStyle(document.querySelector(".header")).backgroundColor;
      const icons = [...document.querySelectorAll(".header .header-actions .header-icon-button")]
        .filter((element) => element.getClientRects().length > 0)
        .map((element) => ({
          color: getComputedStyle(element).color,
          name: element.className,
          shopee: element.matches(".shopee-seal"),
          whatsapp: element.matches(".whatsapp-order-icon"),
        }));
      const float = document.querySelector(".whatsapp-float");
      const result = {
        accent: tokenColor(accentToken),
        floatBackground: float == null ? null : getComputedStyle(float).backgroundColor,
        floatColor: float == null ? null : getComputedStyle(float).color,
        header: tokenColor(headerToken),
        headerBackground,
        icons,
        shopee: tokenColor(shopeeToken),
        whatsapp: tokenColor(whatsappToken),
        whatsappIcon: tokenColor(whatsappIconToken),
        white: tokenColor(whiteToken),
      };
      probe.remove();
      return result;
    },
    {
      accentToken: ACCENT_TOKEN,
      headerToken: HEADER_TOKEN,
      shopeeToken: SHOPEE_TOKEN,
      whatsappIconToken: WHATSAPP_ICON_TOKEN,
      whatsappToken: WHATSAPP_TOKEN,
      whiteToken: WHITE_TOKEN,
    },
  );
}

for (const mode of THEME_MODES) {
  test(`header cart icon uses the accent token, the Shopee icon uses the Shopee orange token and the WhatsApp icon uses the WhatsApp green token in ${mode} mode`, async ({
    page,
  }) => {
    await openHomeInTheme(page, mode);
    const colors = await readIconColors(page);
    expect(colors.icons.length).toBeGreaterThan(0);
    for (const icon of colors.icons) {
      let expected = colors.accent;
      if (icon.whatsapp) {
        expected = colors.whatsappIcon;
      } else if (icon.shopee) {
        expected = colors.shopee;
      }
      expect(icon.color, icon.name).toBe(expected);
    }
  });

  test(`the floating WhatsApp button is WhatsApp green with a white glyph in ${mode} mode`, async ({
    page,
  }) => {
    await openHomeInTheme(page, mode);
    const colors = await readIconColors(page);
    expect(colors.floatBackground).toBe(colors.whatsapp);
    expect(colors.floatColor).toBe(colors.white);
  });

  test(`axe finds no contrast violations in the header in ${mode} mode`, async ({ page }) => {
    await openHomeInTheme(page, mode);
    const results = await new AxeBuilder({ page })
      .include(".header")
      .withRules(["color-contrast"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

test("desktop shows all three header icon buttons", async ({ page }, information) => {
  test.skip(information.project.name.startsWith("mobile"), "desktop header only");
  await page.goto("/");
  const colors = await readIconColors(page);
  expect(colors.icons).toHaveLength(EXPECTED_HEADER_ICON_COUNT);
});

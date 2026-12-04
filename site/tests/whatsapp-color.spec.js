const { AxeBuilder } = require("@axe-core/playwright");
const { test, expect } = require("@playwright/test");
const PAGE_PATHS = ["/", "/catalogo", "/produtos/lousa-magica.html"];
const THEME_MODES = ["dark", "light"];
const WHATSAPP_BUTTON_SELECTOR =
  '[data-kind="whatsapp"], a.button[data-slot="share"], .whatsapp-float';
const WHATSAPP_ICON_TOKEN = "--color-whatsapp-icon";
const WHATSAPP_TOKEN = "--color-whatsapp";

async function readWhatsAppButtons(page) {
  return page.evaluate(
    ({ buttonSelector, iconToken, whatsappToken }) => {
      const probe = document.createElement("span");
      document.body.append(probe);
      const tokenColor = (token) => {
        probe.style.color = `var(${token})`;
        return getComputedStyle(probe).color;
      };
      const roseProbe = document.createElement("span");
      document.body.append(roseProbe);
      const roseColors = new Set();
      for (const sheet of document.styleSheets) {
        let rules = [];
        try {
          rules = [...sheet.cssRules];
        } catch {
          rules = [];
        }
        rules.forEach((rule) => {
          if (rule.style == null) {
            return;
          }
          for (const property of rule.style) {
            if (property.startsWith("--color-rose")) {
              roseProbe.style.color = `var(${property})`;
              roseColors.add(getComputedStyle(roseProbe).color);
            }
          }
        });
      }
      const buttons = [...document.querySelectorAll(buttonSelector)]
        .filter((element) => !element.matches(".button-buy-whatsapp"))
        .map((element) => {
          const style = getComputedStyle(element);
          return {
            background: style.backgroundColor,
            backgroundImage: style.backgroundImage,
            className: element.className,
            color: style.color,
            headerIcon: element.closest(".header-actions") != null,
          };
        });
      const result = {
        buttons,
        icon: tokenColor(iconToken),
        roseColors: [...roseColors],
        whatsapp: tokenColor(whatsappToken),
      };
      probe.remove();
      roseProbe.remove();
      return result;
    },
    {
      buttonSelector: WHATSAPP_BUTTON_SELECTOR,
      iconToken: WHATSAPP_ICON_TOKEN,
      whatsappToken: WHATSAPP_TOKEN,
    },
  );
}

for (const mode of THEME_MODES) {
  for (const path of PAGE_PATHS) {
    test(`every WhatsApp button is WhatsApp green and never rose on ${path} in ${mode} mode`, async ({
      page,
    }) => {
      await page.addInitScript((theme) => {
        localStorage.setItem("atelie-theme", theme);
      }, mode);
      await page.goto(path);
      const data = await readWhatsAppButtons(page);
      expect(data.buttons.length).toBeGreaterThan(0);
      for (const button of data.buttons) {
        const label = `${path} ${mode} ${button.className}`;
        if (button.headerIcon) {
          expect(button.color, label).toBe(data.icon);
        } else {
          expect(button.background, label).toBe(data.whatsapp);
          expect(button.backgroundImage, label).toBe("none");
        }
        expect(data.roseColors, label).not.toContain(button.background);
        if (button.headerIcon) {
          expect(data.roseColors, label).not.toContain(button.color);
        }
      }
    });
  }

  test(`axe finds no contrast violations on WhatsApp buttons in ${mode} mode`, async ({ page }) => {
    await page.addInitScript((theme) => {
      localStorage.setItem("atelie-theme", theme);
    }, mode);
    await page.goto("/");
    const results = await new AxeBuilder({ page })
      .include('[data-kind="whatsapp"]')
      .withRules(["color-contrast"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

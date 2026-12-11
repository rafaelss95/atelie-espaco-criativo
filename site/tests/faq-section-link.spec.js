const { test, expect } = require("@playwright/test");
const DESKTOP_WIDTH_IN_PIXELS = 1280;
const FAQ_LINK_SELECTOR = '.site-navigation a[data-scroll="duvidas-frequentes"]';
const FAQ_LINK_LABEL = "Dúvidas frequentes";
const HEADER_CLEARANCE_TOLERANCE_IN_PIXELS = 1;
const PHONE_WIDTH_IN_PIXELS = 390;
const SOURCE_PATHS = ["/catalogo", "/produtos/tubete"];
const VIEWPORT_HEIGHT_IN_PIXELS = 800;

async function readFaqPosition(page) {
  return page.evaluate(() => {
    const faq = document.querySelector("#duvidas-frequentes");
    const heading = faq.querySelector("h2");
    const header = document.querySelector(".header");
    const active = [...document.querySelectorAll(".site-navigation a[data-active]")].map((link) =>
      link.textContent.trim(),
    );
    return {
      active,
      headerBottom: header.getBoundingClientRect().bottom,
      headingTop: heading.getBoundingClientRect().top,
      sectionTop: faq.getBoundingClientRect().top,
      url: location.pathname + location.hash,
    };
  });
}

for (const width of [PHONE_WIDTH_IN_PIXELS, DESKTOP_WIDTH_IN_PIXELS]) {
  for (const source of SOURCE_PATHS) {
    test(`the FAQ navigation link from ${source} reaches the FAQ section at ${width}`, async ({
      page,
    }) => {
      await page.setViewportSize({ height: VIEWPORT_HEIGHT_IN_PIXELS, width });
      await page.goto(source);
      if (!(await page.getByRole("link", { name: FAQ_LINK_LABEL }).isVisible())) {
        await page.getByRole("button", { name: /menu/i }).first().click();
      }
      const link = page.locator(FAQ_LINK_SELECTOR);
      await expect(link).toHaveText(FAQ_LINK_LABEL);
      await expect(link).toHaveAttribute("href", "/#duvidas-frequentes");
      await link.click();
      await page.waitForURL(/\/#duvidas-frequentes$/u);
      await expect
        .poll(async () => {
          const position = await readFaqPosition(page);
          return (
            position.sectionTop >= position.headerBottom - HEADER_CLEARANCE_TOLERANCE_IN_PIXELS &&
            position.headingTop < VIEWPORT_HEIGHT_IN_PIXELS
          );
        })
        .toBe(true);
      const position = await readFaqPosition(page);
      expect(position.active).toContain(FAQ_LINK_LABEL);
    });
  }
}

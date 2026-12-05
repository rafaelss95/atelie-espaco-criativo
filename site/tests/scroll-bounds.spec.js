const { test, expect } = require("@playwright/test");
const PHONE_HEIGHT_IN_PIXELS = 844;
const PHONE_WIDTH_IN_PIXELS = 390;
const DESKTOP_HEIGHT_IN_PIXELS = 800;
const DESKTOP_WIDTH_IN_PIXELS = 1280;
const pages = [
  ["/", "home"],
  ["/catalogo.html", "catalog"],
  ["/produtos/kit-sacolinhas-meninas.html", "product"],
  ["/404.html", "not-found"],
];

const viewports = [
  { height: PHONE_HEIGHT_IN_PIXELS, width: PHONE_WIDTH_IN_PIXELS },
  { height: DESKTOP_HEIGHT_IN_PIXELS, width: DESKTOP_WIDTH_IN_PIXELS },
];

test.beforeEach(async ({ page }, testInformation) => {
  const theme = testInformation.project.name.includes("dark") ? "dark" : "light";
  await page.emulateMedia({
    colorScheme: theme,
    reducedMotion: "reduce",
  });
  await page.addInitScript((chosen) => {
    localStorage.setItem("atelie-theme", chosen);
  }, theme);
  await page.route("**/*.mp4", (route) => route.abort());
});

test("the document width stays within the viewport @scroll-bounds", async ({
  page,
}, testInformation) => {
  const theme = testInformation.project.name.includes("dark") ? "dark" : "light";
  for (const [url, label] of pages) {
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto(url);
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `${label} ${viewport.width} ${theme}`).toBeLessThanOrEqual(0);
    }
  }
});

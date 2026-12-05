const { test, expect } = require("@playwright/test");
const EXPECTED_THEME_NAMES = [
  "Princesa",
  "Safari",
  "Dinossauro",
  "Unicórnio",
  "Herói",
  "Bailarina",
];
const EXPECTED_THEME_COUNT = 6;
const DESKTOP_ROW_COUNT = 2;
const DESKTOP_THEMES_PER_ROW = 3;
const REMOVED_THEME_LABEL = "Jardim";
const PRODUCT_PAGE_PATH = "/produtos/lousa-magica.html";
const ROW_TOP_TOLERANCE_IN_PIXELS = 2;
const ROSE_TOKEN = "--color-rose-460";

async function readThemeGrid(page) {
  return page.$$eval(".theme-choices > label.sticker", (labels) =>
    labels.map((label) => {
      const rect = label.getBoundingClientRect();
      const input = label.querySelector("input");
      return {
        name: label.querySelector("span")?.textContent.trim() ?? "",
        top: rect.top,
        value: input?.value ?? "",
      };
    }),
  );
}

function countRows(themes) {
  const tops = [];
  themes.forEach((theme) => {
    if (!tops.some((top) => Math.abs(top - theme.top) <= ROW_TOP_TOLERANCE_IN_PIXELS)) {
      tops.push(theme.top);
    }
  });
  return tops.length;
}

test("the personalization theme picker offers six themes without Jardim", async ({ page }) => {
  await page.goto(PRODUCT_PAGE_PATH);
  const themes = await readThemeGrid(page);
  expect(themes).toHaveLength(EXPECTED_THEME_COUNT);
  expect(themes.map((theme) => theme.name)).toEqual(EXPECTED_THEME_NAMES);
  const pickerText = await page.$eval(".theme-choices", (element) => element.innerText);
  expect(pickerText).not.toContain(REMOVED_THEME_LABEL);
  expect(themes.map((theme) => theme.value)).not.toContain(REMOVED_THEME_LABEL);
});

test("the six themes form a balanced three plus three grid on desktop", async ({
  page,
}, information) => {
  test.skip(information.project.name.startsWith("mobile"), "desktop grid only");
  await page.goto(PRODUCT_PAGE_PATH);
  const themes = await readThemeGrid(page);
  expect(countRows(themes)).toBe(DESKTOP_ROW_COUNT);
  const firstRowTop = Math.min(...themes.map((theme) => theme.top));
  const firstRow = themes.filter(
    (theme) => Math.abs(theme.top - firstRowTop) <= ROW_TOP_TOLERANCE_IN_PIXELS,
  );
  expect(firstRow).toHaveLength(DESKTOP_THEMES_PER_ROW);
});

test("the Princesa crown uses the rose palette token in light and dark mode", async ({ page }) => {
  for (const mode of ["light", "dark"]) {
    await page.addInitScript((theme) => {
      localStorage.setItem("atelie-theme", theme);
    }, mode);
    await page.goto(PRODUCT_PAGE_PATH);
    await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
    const colors = await page.$eval(
      ".theme-choices .theme-crown",
      (crown, roseToken) => {
        const toRgb = (value) => {
          const probe = document.createElement("span");
          probe.style.color = value;
          crown.append(probe);
          const rgb = getComputedStyle(probe).color;
          probe.remove();
          return rgb;
        };
        const token = getComputedStyle(document.documentElement).getPropertyValue(roseToken).trim();
        const path = crown.querySelector("path");
        return { fill: toRgb(getComputedStyle(path).fill), token: toRgb(token) };
      },
      ROSE_TOKEN,
    );
    expect(colors.fill, mode).toBe(colors.token);
  }
  const markup = await page.content();
  expect(markup).toContain(`fill="var(${ROSE_TOKEN})"`);
});

test("a stale ?tema=jardim link leaves the default theme selection untouched", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${PRODUCT_PAGE_PATH}?tema=jardim`);
  const state = await page.evaluate(() => ({
    checked: document.querySelectorAll(".theme-choices input[name=theme-pick]:checked").length,
    hidden: document.querySelector("input[name=person-theme]")?.value ?? null,
  }));
  const checked = state.checked;
  const hidden = state.hidden;
  expect(checked).toBe(0);
  expect(hidden).toBe("");
  expect(errors).toEqual([]);
});

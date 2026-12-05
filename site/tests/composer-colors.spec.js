const { test, expect } = require("@playwright/test");
const BACKGROUND_GROUP_NAME = "Cor de fundo";
const GOLD_BACKGROUND_LABEL = "Fundo dourado";
const PRIMARY_GROUP_NAME = "Cor principal";
const TEXT_STICKER_NAME = "Texto";
const TEXT_BOX_NAME = "Recado na arte";
const THEME_MODES = ["dark", "light"];
const PRIMARY_COLORS = [
  { color: "azul", label: "Azul" },
  { color: "dourado", label: "Dourado" },
  { color: "rosa", label: "Rosa" },
];

async function readStage(page) {
  return page.evaluate(() => {
    const stage = document.querySelector(".composer-stage");
    const text = document.querySelector(".composer-item .item-text");
    const textStyle = text == null ? null : getComputedStyle(text);
    return {
      background: stage.getAttribute("data-background"),
      stageImage: getComputedStyle(stage).backgroundImage,
      textBackground: textStyle == null ? null : textStyle.backgroundColor,
      textColor: textStyle == null ? null : textStyle.color,
    };
  });
}

for (const mode of THEME_MODES) {
  test(`the gold background swatch paints the composer stage gold in ${mode} mode`, async ({
    page,
  }) => {
    await page.addInitScript((theme) => {
      localStorage.setItem("atelie-theme", theme);
    }, mode);
    await page.goto("/");
    const before = await readStage(page);
    const gold = page
      .getByRole("group", { name: BACKGROUND_GROUP_NAME })
      .getByRole("button", { exact: true, name: GOLD_BACKGROUND_LABEL })
      .first();
    await gold.scrollIntoViewIfNeeded();
    await gold.click();
    await expect
      .poll(async () => {
        const stage = await readStage(page);
        return stage.background;
      })
      .toBe("dourado");
    const after = await readStage(page);
    expect(after.stageImage).not.toBe(before.stageImage);
    expect(after.stageImage).toContain("gradient");
  });

  for (const entry of PRIMARY_COLORS) {
    test(`the ${entry.color} primary color paints the board text in ${mode} mode`, async ({
      page,
    }) => {
      await page.addInitScript((theme) => {
        localStorage.setItem("atelie-theme", theme);
      }, mode);
      await page.goto("/");
      const textSticker = page.getByRole("button", { exact: true, name: TEXT_STICKER_NAME });
      await textSticker.scrollIntoViewIfNeeded();
      await textSticker.click();
      await expect(page.getByRole("textbox", { name: TEXT_BOX_NAME })).toBeVisible();
      await page.keyboard.press("Escape");
      const primary = page
        .getByRole("group", { name: PRIMARY_GROUP_NAME })
        .getByRole("button", { exact: true, name: entry.label })
        .first();
      await primary.click();
      const stage = await readStage(page);
      const expected = await page.evaluate(() => {
        const composer = document.querySelector(".composer");
        const probe = document.createElement("span");
        probe.style.color = "var(--composer-element-color)";
        composer.append(probe);
        const color = getComputedStyle(probe).color;
        probe.remove();
        return color;
      });
      expect(stage.textColor, `${entry.color} ${mode}`).toBe(expected);
    });
  }
}

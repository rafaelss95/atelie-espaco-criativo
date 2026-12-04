const { readFileSync } = require("node:fs");
const { test, expect } = require("@playwright/test");
const DOWNLOAD_BUTTON_NAME = "Baixar imagem";
const DOWNLOAD_TIMEOUT_IN_MILLISECONDS = 15_000;
const EXPECTED_DOWNLOAD_FILENAME = "meu-tema.png";
const MILK_BOX_NAME = "Caixa Milk";
const PNG_SIGNATURE = "89504E470D0A1A0A";
const PNG_SIGNATURE_BYTES = 8;
const THEME_MODES = ["dark", "light"];

for (const mode of THEME_MODES) {
  test(`the download image button saves a PNG of the board in ${mode} mode`, async ({ page }) => {
    await page.addInitScript((theme) => {
      localStorage.setItem("atelie-theme", theme);
    }, mode);
    await page.goto("/");
    const milk = page.getByRole("button", { exact: true, name: MILK_BOX_NAME });
    await milk.scrollIntoViewIfNeeded();
    await milk.click();
    const download = page.getByRole("button", { exact: true, name: DOWNLOAD_BUTTON_NAME });
    await expect(download).toBeEnabled();
    const downloadPromise = page.waitForEvent("download", {
      timeout: DOWNLOAD_TIMEOUT_IN_MILLISECONDS,
    });
    await download.click();
    const file = await downloadPromise;
    expect(file.suggestedFilename()).toBe(EXPECTED_DOWNLOAD_FILENAME);
    const path = await file.path();
    expect(path).not.toBeNull();
    const bytes = readFileSync(path);
    expect(bytes.subarray(0, PNG_SIGNATURE_BYTES).toString("hex").toUpperCase()).toBe(
      PNG_SIGNATURE,
    );
  });
}

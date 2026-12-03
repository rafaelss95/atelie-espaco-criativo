const { test, expect } = require("@playwright/test");

test("the cart edge tracks the panel while it opens and closes @cart-motion", async ({ page }) => {
  await page.goto("/");
  const dialog = page.getByRole("dialog", { name: "Carrinho" });

  await page.getByRole("button", { name: "Carrinho", exact: true }).click();
  await expectSteadySlide(page);
  await waitForSlideToFinish(page);
  await dialog.getByRole("button", { name: "Fechar carrinho" }).click();
  await expectSteadySlide(page);
  await expect(dialog).toBeHidden();

  await page.getByRole("button", { name: "Carrinho", exact: true }).click();
  await waitForSlideToFinish(page);
  await page.keyboard.press("Escape");
  await expectSteadySlide(page);
  await expect(dialog).toBeHidden();

  await page.getByRole("button", { name: "Carrinho", exact: true }).click();
  await waitForSlideToFinish(page);
  await page.mouse.click(12, 140);
  await expectSteadySlide(page);
  await expect(dialog).toBeHidden();
});

async function waitForSlideToFinish(page) {
  await expect
    .poll(() =>
      page.evaluate(() => {
        const icon = document.querySelector(".cart-edge");
        const panel = document.querySelector(".cart-dialog");
        return [...icon.getAnimations(), ...panel.getAnimations()].some(
          (item) => item.playState === "running",
        );
      }),
    )
    .toBe(false);
}

async function expectSteadySlide(page) {
  const samples = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const icon = document.querySelector(".cart-edge");
        const panel = document.querySelector(".cart-dialog");
        const frames = [];
        const started = performance.now();
        const step = () => {
          const iconBox = icon.getBoundingClientRect();
          const panelBox = panel.getBoundingClientRect();
          frames.push({
            distance: panelBox.left - iconBox.right,
            iconRunning: icon.getAnimations().some((item) => item.playState === "running"),
            panelRunning: panel.getAnimations().some((item) => item.playState === "running"),
          });
          if (performance.now() - started < 320) {requestAnimationFrame(step);}
          else {resolve(frames);}
        };
        requestAnimationFrame(step);
      }),
  );
  const moving = samples.filter((sample) => sample.iconRunning && sample.panelRunning);
  expect(moving.length).toBeGreaterThanOrEqual(3);
  const distances = moving.map((sample) => sample.distance);
  expect(Math.max(...distances) - Math.min(...distances)).toBeLessThanOrEqual(2);
}

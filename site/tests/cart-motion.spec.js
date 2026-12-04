const CART_EDGE_HOVER_SETTLE_MS = 120;
const CART_EDGE_HOVER_TOLERANCE_IN_PIXELS = 2;
const MINIMUM_SLIDE_FRAMES = 3;
const OUTSIDE_CLICK_X_IN_PIXELS = 12;
const OUTSIDE_CLICK_Y_IN_PIXELS = 140;
const SLIDE_DISTANCE_TOLERANCE_IN_PIXELS = 2;
const SLIDE_SAMPLE_WINDOW_IN_MILLISECONDS = 320;
const { test, expect } = require("@playwright/test");

test("the closed cart edge stays put while hovered @cart-motion", async ({ page }) => {
  await page.goto("/");
  const edge = page.locator("[data-part='cart-edge']");
  await expect(edge).toBeVisible();
  const before = await edge.boundingBox();
  await edge.hover();
  await page.waitForTimeout(CART_EDGE_HOVER_SETTLE_MS);
  const after = await edge.boundingBox();
  expect(Math.abs(after.x - before.x)).toBeLessThanOrEqual(CART_EDGE_HOVER_TOLERANCE_IN_PIXELS);
  expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(CART_EDGE_HOVER_TOLERANCE_IN_PIXELS);
});

test("the cart drawer paints an opaque panel and hides float chrome on WebKit @cart-webkit", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { exact: true, name: "Carrinho" }).click();
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  await expect(dialog).toBeVisible();
  const panelStyle = await page.evaluate(() => {
    const panel = document.querySelector(".cart-dialog");
    const style = getComputedStyle(panel);
    return {
      background: style.background,
      backgroundColor: style.backgroundColor,
    };
  });
  expect(panelStyle.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  expect(panelStyle.background).not.toBe("none");
  const floatHidden = await page.evaluate(() => {
    const nodes = [
      ...document.querySelectorAll(
        ".float-navigation, .whatsapp-float, .float-catalog-call-to-action",
      ),
    ];
    return nodes.every((node) => {
      const style = getComputedStyle(node);
      return (
        style.visibility === "hidden" || style.opacity === "0" || style.pointerEvents === "none"
      );
    });
  });
  expect(floatHidden).toBe(true);
});

test("the cart edge tracks the panel while it opens and closes @cart-motion", async ({ page }) => {
  await page.goto("/");
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  await page.getByRole("button", { exact: true, name: "Carrinho" }).click();
  await expectSteadySlide(page);
  await waitForSlideToFinish(page);
  await dialog.getByRole("button", { name: "Fechar carrinho" }).click();
  await expectSteadySlide(page);
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { exact: true, name: "Carrinho" }).click();
  await waitForSlideToFinish(page);
  await page.keyboard.press("Escape");
  await expectSteadySlide(page);
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { exact: true, name: "Carrinho" }).click();
  await waitForSlideToFinish(page);
  await page.mouse.click(OUTSIDE_CLICK_X_IN_PIXELS, OUTSIDE_CLICK_Y_IN_PIXELS);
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
    (sampleWindowInMilliseconds) =>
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
          if (performance.now() - started < sampleWindowInMilliseconds) {
            requestAnimationFrame(step);
          } else {
            resolve(frames);
          }
        };
        requestAnimationFrame(step);
      }),
    SLIDE_SAMPLE_WINDOW_IN_MILLISECONDS,
  );
  const moving = samples.filter((sample) => sample.iconRunning && sample.panelRunning);
  expect(moving.length).toBeGreaterThanOrEqual(MINIMUM_SLIDE_FRAMES);
  const distances = moving.map((sample) => sample.distance);
  expect(Math.max(...distances) - Math.min(...distances)).toBeLessThanOrEqual(
    SLIDE_DISTANCE_TOLERANCE_IN_PIXELS,
  );
}

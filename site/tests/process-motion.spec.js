const { test, expect } = require("@playwright/test");
const PROCESS_ANIMATIONS = [
  ["pick", "selection", "selection-cursor", "processChooseCursor"],
  ["pen", "personalization", "personalize-writing", "processPersonalizeWrite"],
  ["make", "production", "production-paper", "processPrintFeed"],
  ["pack", "shipping", "shipping-vehicle", "processShippingVehicle"],
];

async function animationIsRunning(locator) {
  return locator.evaluate((element) =>
    element.getAnimations().some((animation) => animation.playState === "running"),
  );
}

test("each process icon runs its step animation without hover", async ({ page }) => {
  await page.goto("/");
  for (const [step, iconName, animatedPart, animationName] of PROCESS_ANIMATIONS) {
    const icon = page.locator(`[data-step="${step}"] svg`);
    const animatedElement = icon.locator(`[data-part="${animatedPart}"]`);
    await expect(icon).toHaveAttribute("data-icon", iconName);
    await expect(animatedElement).toHaveCSS("animation-name", animationName);
    await expect.poll(() => animationIsRunning(animatedElement)).toBe(true);
  }
});

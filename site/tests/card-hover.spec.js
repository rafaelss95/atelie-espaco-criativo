const { test, expect } = require("@playwright/test");
const MINIMUM_HOVER_LIFT_IN_PIXELS = 2;
test("process Cards lift on hover after reveal", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "Como funciona" });
  const cards = section.getByRole("article");
  const cardCount = await cards.count();
  expect(cardCount).toBeGreaterThan(0);
  await section.scrollIntoViewIfNeeded();
  for (let index = 0; index < cardCount; index += 1) {
    const card = cards.nth(index);
    await expect(card).toHaveCSS("transform", "none");
    const baseShadow = await card.evaluate((element) => getComputedStyle(element).boxShadow);
    await card.hover();
    await expect(card).toHaveCSS("box-shadow", baseShadow);
    await expect
      .poll(async () =>
        card.evaluate((element) => new DOMMatrixReadOnly(getComputedStyle(element).transform).m42),
      )
      .toBeLessThan(-MINIMUM_HOVER_LIFT_IN_PIXELS);
  }
});

test("the video Card shares the process Card spring lift", async ({ page }) => {
  await page.goto("/");
  const processCard = page
    .getByRole("region", { name: "Como funciona" })
    .getByRole("article")
    .first();
  const videoCard = page.getByRole("region", { name: "Produtos mais vendidos" });
  await videoCard.scrollIntoViewIfNeeded();
  const processTransition = await processCard.evaluate((element) =>
    getComputedStyle(element)
      .transition.split(",")
      .map((transition) => transition.trim())
      .find((transition) => transition.startsWith("transform ")),
  );
  const videoTransition = await videoCard.evaluate((element) =>
    getComputedStyle(element)
      .transition.split(",")
      .map((transition) => transition.trim())
      .find((transition) => transition.startsWith("transform ")),
  );
  expect(videoTransition).toBe(processTransition);
  const topBeforeHover = await videoCard.evaluate((element) => element.getBoundingClientRect().top);
  await videoCard.hover();
  await expect
    .poll(async () => videoCard.evaluate((element) => element.getBoundingClientRect().top))
    .toBeLessThan(topBeforeHover - MINIMUM_HOVER_LIFT_IN_PIXELS);
});

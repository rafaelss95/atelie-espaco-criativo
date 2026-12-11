import { expect, test } from "@playwright/test";

test("serves editable store records through the local data API", async ({ request }) => {
  const categoriesResponse = await request.get("/api/categories");
  const feedbackResponse = await request.get("/api/feedbacks");
  const promotionResponse = await request.get("/api/promotions");
  const regionResponse = await request.get("/api/shipping-regions");
  expect(categoriesResponse.ok()).toBe(true);
  expect(feedbackResponse.ok()).toBe(true);
  expect(promotionResponse.ok()).toBe(true);
  expect(regionResponse.ok()).toBe(true);
  await expect(categoriesResponse.json()).resolves.toMatchObject({
    categories: expect.arrayContaining([
      { id: "aniversario", label: "Aniversário" },
      { id: "batizado", label: "Batizado" },
    ]),
  });
  await expect(feedbackResponse.json()).resolves.toMatchObject({
    feedbacks: expect.arrayContaining([
      expect.objectContaining({ city: "Itabaiana", name: "Caio", rating: 5 }),
    ]),
  });
  await expect(promotionResponse.json()).resolves.toMatchObject({
    promotions: [expect.objectContaining({ id: "site-wide-5", value: 5 })],
  });
  await expect(regionResponse.json()).resolves.toMatchObject({
    regions: expect.arrayContaining([
      expect.objectContaining({ id: "SAO_PAULO", label: "São Paulo" }),
    ]),
  });
});

test("renders database categories and feedback on the storefront", async ({ page }) => {
  await page.goto("/catalogo");
  await expect(page.getByRole("tab", { name: "Aniversário" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "Batizado" })).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("Ficou do jeito que a gente pediu.").first()).toBeVisible();
  const feedbackCard = page.locator("[data-variant='feedback']").first();
  const feedbackStars = feedbackCard.locator(".stars");
  await expect(feedbackCard).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(feedbackStars).toHaveCSS("color", "rgb(255, 171, 0)");
});

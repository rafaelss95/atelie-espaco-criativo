const { test, expect } = require("@playwright/test");
const CENTER_DIVISOR = 2;
const FLOAT_FIELD_BORDER_WIDTH = "1.5px";
const LABEL_CENTER_TOLERANCE_IN_PIXELS = 2;
const FIELD_ALIGNMENT_TOLERANCE_IN_PIXELS = 1;
const PERSONALIZATION_FIELDS = ["Data do evento", "Idade", "Nome", "Observações"];

test("product fields keep their border and the event date label stays in its input", async ({
  page,
}) => {
  await page.goto("/produtos/kit-festa-luxo-meninas");
  const borderWidths = await Promise.all(
    PERSONALIZATION_FIELDS.map((label) =>
      page.getByLabel(label).evaluate((field) => getComputedStyle(field).borderTopWidth),
    ),
  );
  expect(borderWidths).toHaveLength(PERSONALIZATION_FIELDS.length);
  expect(borderWidths.every((width) => width === FLOAT_FIELD_BORDER_WIDTH)).toBe(true);
  const alignment = await page.getByLabel("Data do evento").evaluate((input, centerDivisor) => {
    const inputBounds = input.getBoundingClientRect();
    const labelBounds = input.nextElementSibling.getBoundingClientRect();
    return {
      inputCenter: inputBounds.top + inputBounds.height / centerDivisor,
      labelCenter: labelBounds.top + labelBounds.height / centerDivisor,
    };
  }, CENTER_DIVISOR);
  expect(Math.abs(alignment.inputCenter - alignment.labelCenter)).toBeLessThanOrEqual(
    LABEL_CENTER_TOLERANCE_IN_PIXELS,
  );
});

test("product gender follows the identity fields and observations use the full row", async ({
  page,
}) => {
  await page.goto("/produtos/kit-festa-luxo-meninas");
  const identityBottom = await page
    .getByLabel("Idade")
    .evaluate((field) => field.getBoundingClientRect().bottom);
  const genderTop = await page
    .getByRole("group", { name: "Gênero" })
    .evaluate((field) => field.getBoundingClientRect().top);
  expect(genderTop).toBeGreaterThanOrEqual(identityBottom);
  const eventDate = await page.getByLabel("Data do evento").evaluate((field) => {
    const rect = field.getBoundingClientRect();
    return { left: rect.left, width: rect.width };
  });
  const observations = await page.getByLabel("Observações").evaluate((field) => {
    const rect = field.getBoundingClientRect();
    return { left: rect.left, width: rect.width };
  });
  expect(Math.abs(observations.left - eventDate.left)).toBeLessThanOrEqual(
    FIELD_ALIGNMENT_TOLERANCE_IN_PIXELS,
  );
  expect(Math.abs(observations.width - eventDate.width)).toBeLessThanOrEqual(
    FIELD_ALIGNMENT_TOLERANCE_IN_PIXELS,
  );
});

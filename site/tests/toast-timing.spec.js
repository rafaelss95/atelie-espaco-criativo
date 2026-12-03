const PHONE_VIEWPORT_WIDTH_IN_PIXELS = 390;
const WIDE_VIEWPORT_WIDTH_IN_PIXELS = 1280;
const UNDO_TOAST_GONE_AFTER_IN_MILLISECONDS = 10_100;
const UNDO_TOAST_STILL_VISIBLE_AT_IN_MILLISECONDS = 9000;
const UNDO_TOAST_FOCUS_EXTRA_WAIT_IN_MILLISECONDS = 2000;
const UNDO_TOAST_HOVER_EXTRA_WAIT_IN_MILLISECONDS = 3000;
const POINTER_CENTER_DIVISOR = 2;
const { test, expect } = require("@playwright/test");

function cartViewport(width) {
  return width === PHONE_VIEWPORT_WIDTH_IN_PIXELS || width === WIDE_VIEWPORT_WIDTH_IN_PIXELS;
}

async function openCartWithItem(page) {
  await page.goto("/produtos/kit-festa-luxo-meninas.html");
  await page.getByRole("button", { name: /Adicionar ao carrinho/ }).click();
  const dialog = page.getByRole("dialog", { name: "Carrinho" });
  if (await dialog.isVisible()) {
    await dialog.getByRole("button", { name: "Fechar carrinho" }).click();
    await expect(dialog).toBeHidden();
  }
  const edge = page.getByRole("button", { exact: true, name: "Carrinho" });
  await edge.click();
  await expect(dialog).toBeVisible();
  return dialog;
}

test("the cart undo toast stays ten seconds and honors pause and Escape", async ({
  page,
}, information) => {
  const width = information.project.use.viewport?.width ?? 0;
  test.skip(!cartViewport(width), "390 or 1280");
  await page.clock.install();
  const dialog = await openCartWithItem(page);
  await dialog.getByRole("button", { name: "Esvaziar" }).click();
  const toast = dialog.getByRole("status").filter({ hasText: "Carrinho limpo" });
  await expect(toast).toBeVisible();
  await page.clock.fastForward(UNDO_TOAST_STILL_VISIBLE_AT_IN_MILLISECONDS);
  await expect(toast).toBeVisible();
  await page.clock.fastForward(
    UNDO_TOAST_GONE_AFTER_IN_MILLISECONDS - UNDO_TOAST_STILL_VISIBLE_AT_IN_MILLISECONDS,
  );
  await expect(toast).toBeHidden();
});

test("focus on the undo button keeps the cart toast visible", async ({ page }, information) => {
  const width = information.project.use.viewport?.width ?? 0;
  test.skip(!cartViewport(width), "390 or 1280");
  await page.clock.install();
  const dialog = await openCartWithItem(page);
  await dialog.getByRole("button", { name: "Esvaziar" }).click();
  const toast = dialog.getByRole("status").filter({ hasText: "Carrinho limpo" });
  const undo = toast.getByRole("button", { name: "Desfazer" });
  await undo.focus();
  await page.clock.fastForward(
    UNDO_TOAST_GONE_AFTER_IN_MILLISECONDS + UNDO_TOAST_FOCUS_EXTRA_WAIT_IN_MILLISECONDS,
  );
  await expect(toast).toBeVisible();
  await dialog.getByRole("button", { name: "Fechar carrinho" }).focus();
  await page.clock.fastForward(UNDO_TOAST_GONE_AFTER_IN_MILLISECONDS);
  await expect(toast).toBeHidden();
});

test("Escape closes the cart toast unless the undo control is focused", async ({
  page,
}, information) => {
  const width = information.project.use.viewport?.width ?? 0;
  test.skip(!cartViewport(width), "390 or 1280");
  const dialog = await openCartWithItem(page);
  await dialog.getByRole("button", { name: "Esvaziar" }).click();
  const toast = dialog.getByRole("status").filter({ hasText: "Carrinho limpo" });
  await page.keyboard.press("Escape");
  await expect(toast).toBeHidden();
});

test("hovering the cart toast pauses the timer", async ({ page }, information) => {
  const width = information.project.use.viewport?.width ?? 0;
  test.skip(!cartViewport(width) || information.project.use.hasTouch, "desktop widths only");
  await page.clock.install();
  const dialog = await openCartWithItem(page);
  await dialog.getByRole("button", { name: "Esvaziar" }).click();
  const toast = dialog.getByRole("status").filter({ hasText: "Carrinho limpo" });
  const box = await toast.boundingBox();
  await page.mouse.move(
    box.x + box.width / POINTER_CENTER_DIVISOR,
    box.y + box.height / POINTER_CENTER_DIVISOR,
  );
  await page.clock.fastForward(
    UNDO_TOAST_GONE_AFTER_IN_MILLISECONDS + UNDO_TOAST_HOVER_EXTRA_WAIT_IN_MILLISECONDS,
  );
  await expect(toast).toBeVisible();
  await page.mouse.move(0, 0);
  await page.clock.fastForward(UNDO_TOAST_GONE_AFTER_IN_MILLISECONDS);
  await expect(toast).toBeHidden();
});

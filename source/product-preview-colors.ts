export function readProductBackgroundHex(form: ParentNode): string {
  const row = form.querySelector("[data-sheet-background]");
  const hidden = form.querySelector<HTMLInputElement>("[name=person-background]");
  if (hidden?.value) {
    return hidden.value.toLowerCase();
  }
  const active = row?.querySelector<HTMLElement>(
    ".background-swatch[data-active], .color-dot[data-active]",
  );
  const activeColor = active?.dataset.color;
  if (activeColor) {
    return activeColor.toLowerCase();
  }
  const input = row?.querySelector<HTMLInputElement>('input[type="color"]');
  return (input?.value || "var(--color-accent)").toLowerCase();
}

export function readProductAccentHex(form: ParentNode): string {
  const picker = form.querySelector("[data-color-picker]");
  const named = form.querySelector<HTMLInputElement>("[name=person-color]");
  const input = picker?.querySelector<HTMLInputElement>('input[type="color"]') || named;
  return (input?.value || "var(--color-accent)").toLowerCase();
}

export function syncProductPreviewColorVariables(form: ParentNode): void {
  const detail = form instanceof Element ? form.closest(".product-detail") : null;
  const stage = detail?.querySelector<HTMLElement>(".product-stage");
  if (!stage) {
    return;
  }
  stage.style.setProperty("--product-preview-background", readProductBackgroundHex(form));
  stage.style.setProperty("--product-preview-accent", readProductAccentHex(form));
}

export function productPreviewImageSource(stage: ParentNode | null): string | null {
  if (!stage) {
    return null;
  }
  const image = stage.querySelector<HTMLImageElement>("img.product-photo");
  return image?.getAttribute("src") ?? null;
}

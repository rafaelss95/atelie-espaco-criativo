function selectedProductAccent(form: ParentNode): string {
  const category =
    typeof Element !== "undefined" && form instanceof Element
      ? form.closest(".product-detail")?.getAttribute("data-product-category")
      : null;
  if (category === "batizado") {
    return "var(--color-accent-baptism)";
  }
  if (form.querySelector('[data-tone="boys"] input:checked')) {
    return "var(--color-accent-boys)";
  }
  if (form.querySelector('[data-choice="gender"] input:checked')) {
    return "var(--color-accent-girls)";
  }
  const defaultTone =
    typeof Element !== "undefined" && form instanceof Element
      ? form.closest(".product-detail")?.getAttribute("data-product-tone")
      : null;
  if (defaultTone === "boys") {
    return "var(--color-accent-boys)";
  }
  if (defaultTone === "girls") {
    return "var(--color-accent-girls)";
  }
  return "var(--color-accent)";
}

export function readProductBackgroundHex(form: ParentNode): string {
  return selectedProductAccent(form);
}

export function readProductAccentHex(form: ParentNode): string {
  return selectedProductAccent(form);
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

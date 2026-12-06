export function readProductBackgroundHex(_form: ParentNode): string {
  return "var(--color-accent)";
}

export function readProductAccentHex(_form: ParentNode): string {
  return "var(--color-accent)";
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

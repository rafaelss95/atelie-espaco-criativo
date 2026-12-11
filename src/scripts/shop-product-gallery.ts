import type { ProductRecord } from "#source/product-repository.ts";
import type { PromotionRule } from "#source/promotions.ts";
import {
  ART_FALLBACK_X_IN_PIXELS,
  ART_FALLBACK_Y_IN_PIXELS,
  ART_FONT_MINIMUM_IN_PIXELS,
  ART_FONT_START_IN_PIXELS,
  ART_GALLERY_LABEL_X_IN_PIXELS,
  ART_GALLERY_LABEL_Y_IN_PIXELS,
  ART_LABEL_RECT_MAX_VIEWBOX_FRACTION,
  ART_LABEL_VERTICAL_RATIO,
  ART_NOTE_WIDTH_IN_PIXELS,
  ART_VIEWBOX_FALLBACK_IN_PIXELS,
  ART_VIEWBOX_HEIGHT_IN_PIXELS,
  BLUE_CHANNEL_START,
  CENTER_DIVISOR,
  CHROMA_HALF_DIVISOR,
  COLOR_CHANNEL_COUNT,
  COLOR_CHANNEL_MAXIMUM,
  FULL_CIRCLE_IN_DEGREES,
  GREEN_HUE_MAXIMUM_IN_DEGREES,
  GREEN_HUE_MINIMUM_IN_DEGREES,
  HEX_COLOR_LENGTH,
  HEX_PAIR_LENGTH,
  HEX_RADIX,
  HUE_BLUE_SHIFT,
  HUE_CYAN_LIMIT,
  HUE_DEGREES_PER_SECTOR,
  HUE_GREEN_LIMIT,
  HUE_GREEN_SHIFT,
  HUE_PAIR_MODULUS,
  HUE_RED_LIMIT,
  HUE_SECTOR_COUNT,
  HUE_YELLOW_LIMIT,
  LIGHTNESS_DIVISOR,
  LIGHTNESS_MIDPOINT,
  LIGHTNESS_SCALE,
  PALE_LIGHTNESS,
  PALE_SATURATION,
  PINK_HUE_WRAP_END_IN_DEGREES,
  PINK_HUE_WRAP_START_IN_DEGREES,
  PRODUCT_ART_DELAY_IN_MILLISECONDS,
  PRODUCT_GALLERY_MINIMUM_IMAGE_COUNT,
  PRODUCT_GALLERY_TRANSITION_DURATION_IN_MILLISECONDS,
  QUANTITY_BUBBLE_INSET_IN_PIXELS,
  ROSE_HUE_IN_DEGREES,
  WASH_SATURATION_FLOOR,
  WASH_SATURATION_MAXIMUM,
  WASH_SATURATION_MINIMUM,
} from "#shop/shop-constants.ts";
import { copy } from "#source/copy.ts";
import {
  mountPersonalizationLabelPlate,
  syncPersonalizationArtCopy,
} from "#source/personalization-preview-art.ts";
import { getProductFromApi } from "#source/product-api-client.ts";
import {
  productPreviewImageSource,
  readProductAccentHex,
  readProductBackgroundHex,
  syncProductPreviewColorVariables,
} from "#source/product-preview-colors.ts";
import { resolveProductPrice } from "#source/promotions.ts";

type ShopProductGalleryDependencies = {
  currentCatalogCategoryByProductId: Record<string, string>;
  currentPiecePriceByProductId: Record<string, number>;
  currentProductIdByRouteSlug: Map<string, string>;
  currentProductPieceMixById: Map<string, ProductRecord["pieceMix"]>;
  getCurrentPromotionRules: () => readonly PromotionRule[];
  setCurrentPromotionRules: (rules: readonly PromotionRule[]) => void;
  syncProductPiecePrices: () => void;
};

export function createShopProductGallery(dependencies: ShopProductGalleryDependencies) {
  const {
    currentCatalogCategoryByProductId,
    currentPiecePriceByProductId,
    currentProductIdByRouteSlug,
    currentProductPieceMixById,
    syncProductPiecePrices,
  } = dependencies;
  const productSvgCache = new Map<string, string>();
  let productArtTimer = 0;
  let productArtKey = "";
  const GOLD_HEX = new Set([
    "var(--personalization-accent-princess)",
    "var(--personalization-art-gold-deep)",
    "var(--personalization-art-gold-pale)",
    "var(--personalization-art-gold-soft)",
    "var(--personalization-art-gold-yellow)",
    "var(--personalization-art-gold-warm)",
  ]);
  function assetPath(src) {
    if (!src) {
      return "";
    }
    if (src.startsWith("data:")) {
      return src;
    }
    try {
      return new URL(src, location.href).pathname;
    } catch {
      return src;
    }
  }
  function cartImageSource(image) {
    if (!(image instanceof SVGSVGElement)) {
      return assetPath(image?.currentSrc || image?.src || image?.getAttribute("src") || "");
    }
    const clone = image.cloneNode(true) as SVGSVGElement;
    const computedStyle = window.getComputedStyle(image);
    for (const property of computedStyle) {
      if (property.startsWith("--")) {
        clone.style.setProperty(property, computedStyle.getPropertyValue(property));
      }
    }
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(clone.outerHTML)}`;
  }
  function hexHue(hex) {
    const raw = (hex || "").replace("#", "");
    if (raw.length < HEX_COLOR_LENGTH) {
      return 0;
    }
    const r = parseInt(raw.slice(0, HEX_PAIR_LENGTH), 16) / COLOR_CHANNEL_MAXIMUM;
    const g = parseInt(raw.slice(HEX_PAIR_LENGTH, BLUE_CHANNEL_START), 16) / COLOR_CHANNEL_MAXIMUM;
    const b = parseInt(raw.slice(BLUE_CHANNEL_START, HEX_COLOR_LENGTH), 16) / COLOR_CHANNEL_MAXIMUM;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    if (max === min) {
      return 0;
    }
    const d = max - min;
    let h = 0;
    switch (max) {
      case r: {
        h = ((g - b) / d) % HUE_SECTOR_COUNT;
        break;
      }
      case g: {
        h = (b - r) / d + HUE_GREEN_SHIFT;
        break;
      }
      case b: {
        h = (r - g) / d + HUE_BLUE_SHIFT;
        break;
      }
    }
    h *= HUE_DEGREES_PER_SECTOR;
    return h < 0 ? h + FULL_CIRCLE_IN_DEGREES : h;
  }
  function hslFromHex(hex) {
    const raw = (hex || "").replace("#", "");
    if (raw.length < HEX_COLOR_LENGTH) {
      return [0, 0, 0];
    }
    const r = parseInt(raw.slice(0, HEX_PAIR_LENGTH), 16) / COLOR_CHANNEL_MAXIMUM;
    const g = parseInt(raw.slice(HEX_PAIR_LENGTH, BLUE_CHANNEL_START), 16) / COLOR_CHANNEL_MAXIMUM;
    const b = parseInt(raw.slice(BLUE_CHANNEL_START, HEX_COLOR_LENGTH), 16) / COLOR_CHANNEL_MAXIMUM;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / LIGHTNESS_DIVISOR;
    if (max === min) {
      return [0, 0, l];
    }
    const d = max - min;
    const s = l > LIGHTNESS_MIDPOINT ? d / (LIGHTNESS_SCALE - max - min) : d / (max + min);
    return [hexHue(hex), s, l];
  }
  function hexFromHsl(h, s, l) {
    const c = (1 - Math.abs(LIGHTNESS_SCALE * l - 1)) * s;
    const hp =
      (((h % FULL_CIRCLE_IN_DEGREES) + FULL_CIRCLE_IN_DEGREES) % FULL_CIRCLE_IN_DEGREES) /
      HUE_DEGREES_PER_SECTOR;
    const x = c * (1 - Math.abs((hp % HUE_PAIR_MODULUS) - 1));
    let r = 0;
    let g = 0;
    let b = 0;
    if (hp < 1) {
      [r, g, b] = [c, x, 0];
    } else if (hp < HUE_RED_LIMIT) {
      [r, g, b] = [x, c, 0];
    } else if (hp < HUE_YELLOW_LIMIT) {
      [r, g, b] = [0, c, x];
    } else if (hp < HUE_GREEN_LIMIT) {
      [r, g, b] = [0, x, c];
    } else if (hp < HUE_CYAN_LIMIT) {
      [r, g, b] = [x, 0, c];
    } else {
      [r, g, b] = [c, 0, x];
    }
    const m = l - c / CHROMA_HALF_DIVISOR;
    const ch = (n) =>
      Math.round((n + m) * COLOR_CHANNEL_MAXIMUM)
        .toString(HEX_RADIX)
        .padStart(HEX_PAIR_LENGTH, "0");
    return `#${ch(r)}${ch(g)}${ch(b)}`;
  }
  function shiftKitColor(hex, targetHue) {
    const raw = (hex || "").replace("#", "");
    const full = `#${raw.slice(0, HEX_COLOR_LENGTH).toLowerCase()}`;
    if (GOLD_HEX.has(full)) {
      return hex;
    }
    const [h, s, l] = hslFromHex(full);
    if (s < PALE_SATURATION || l > PALE_LIGHTNESS) {
      return hex;
    }
    if (h >= GREEN_HUE_MINIMUM_IN_DEGREES && h <= GREEN_HUE_MAXIMUM_IN_DEGREES) {
      return hex;
    }
    const pink = h >= PINK_HUE_WRAP_START_IN_DEGREES || h <= PINK_HUE_WRAP_END_IN_DEGREES;
    if (pink) {
      let next = h + (targetHue - ROSE_HUE_IN_DEGREES);
      next = ((next % FULL_CIRCLE_IN_DEGREES) + FULL_CIRCLE_IN_DEGREES) % FULL_CIRCLE_IN_DEGREES;
      return hexFromHsl(next, s, l);
    }
    return hexFromHsl(targetHue, s, l);
  }
  function paintSvgBackground(svg, hex) {
    if (!hex) {
      return;
    }
    const [hue, sat] = hslFromHex(hex);
    svg.querySelectorAll(copy.text.svgGradientTagNames).forEach((grad) => {
      if (grad.id !== "background" && !/(^|-)background$/i.test(grad.id)) {
        return;
      }
      grad.querySelectorAll("stop").forEach((stop) => {
        const current = stop.getAttribute("stop-color") || "var(--personalization-art-pink-soft)";
        const parts = hslFromHex(current);
        const nextSat =
          sat < WASH_SATURATION_FLOOR
            ? parts[1]
            : Math.max(WASH_SATURATION_MINIMUM, Math.min(WASH_SATURATION_MAXIMUM, parts[1]));
        stop.setAttribute("stop-color", hexFromHsl(hue, nextSat, parts[2]));
      });
    });
  }
  function recolorSvgText(svgText, color) {
    const target = hexHue(resolveProductColor(color || "var(--color-rose-460)"));
    return svgText.replace(/#([0-9a-fA-F]{6})\b/g, (hex) => shiftKitColor(hex, target));
  }
  function resolveProductColor(color) {
    if (/^#[\da-f]{6}$/iu.test(color)) {
      return color;
    }
    const probe = document.createElement("span");
    probe.style.color = color;
    document.body.append(probe);
    const channels = getComputedStyle(probe).color.match(/\d+/gu);
    probe.remove();
    if (!channels || channels.length < COLOR_CHANNEL_COUNT) {
      return color;
    }
    return `#${channels
      .slice(0, COLOR_CHANNEL_COUNT)
      .map((channel) => Number(channel).toString(HEX_RADIX).padStart(HEX_PAIR_LENGTH, "0"))
      .join("")}`;
  }
  function productArtState() {
    const form = document.querySelector(".product-personal");
    const stage = document.querySelector(".product-stage");
    const src = productPreviewImageSource(stage);
    if (!form || !src) {
      return null;
    }
    syncProductPreviewColorVariables(form);
    return {
      age: form.querySelector("[name=person-age]")?.value.trim() || "",
      background: readProductBackgroundHex(form),
      color: readProductAccentHex(form),
      name: form.querySelector("[name=person-name]")?.value.trim() || "",
      notes: form.querySelector("[name=person-notes]")?.value.trim() || "",
      src,
      units: form.querySelector("[name=person-units]:checked")?.value || "10",
    };
  }
  function artKey(state) {
    return `${state.src}|${state.color}|${state.background}|${state.units}`;
  }
  function personalizationPlaceholders() {
    return {
      age: copy.text.personalizationPreviewPlaceholderAge,
      name: copy.text.personalizationPreviewPlaceholderName,
    };
  }
  function writeArtCopy(svg, state) {
    syncPersonalizationArtCopy(svg, state, personalizationPlaceholders());
    const quantity = svg.querySelector<SVGTextElement>('[data-part="product-art-quantity"]');
    if (quantity) {
      quantity.textContent = state.units;
      quantity.setAttribute("fill", state.color || "var(--color-rose-460)");
    }
    const quantityCircle = svg.querySelector<SVGCircleElement>(".art-quantity circle");
    quantityCircle?.setAttribute("stroke", state.color || "var(--color-rose-460)");
    const note = svg.querySelector(".art-note");
    if (note) {
      note.textContent = state.notes || "";
      note.setAttribute("display", state.notes ? "" : "none");
      fitArtLine(note, ART_NOTE_WIDTH_IN_PIXELS);
    }
  }
  function fitArtLine(node, maxWidth) {
    if (!node || !node.getComputedTextLength) {
      return;
    }
    let size = Number(node.getAttribute("font-size")) || ART_FONT_START_IN_PIXELS;
    while (size > ART_FONT_MINIMUM_IN_PIXELS && node.getComputedTextLength() > maxWidth) {
      size -= 1;
      node.setAttribute("font-size", String(size));
    }
  }
  function svgNode(svg, name) {
    return svg.ownerDocument.createElementNS("http://www.w3.org/2000/svg", name);
  }
  function addQuantityBubble(svg, state) {
    const color = state.color || "var(--color-rose-460)";
    const width = svg.viewBox.baseVal.width || ART_VIEWBOX_FALLBACK_IN_PIXELS;
    const anchor = svgNode(svg, "g");
    anchor.setAttribute("class", "art-quantity-anchor");
    anchor.setAttribute("transform", `translate(${width - QUANTITY_BUBBLE_INSET_IN_PIXELS} 58)`);
    const bubble = svgNode(svg, "g");
    bubble.setAttribute("class", "art-quantity");
    const circle = svgNode(svg, "circle");
    circle.setAttribute("r", "26");
    circle.setAttribute("fill", "var(--color-neutral-110)");
    circle.setAttribute("stroke", color);
    circle.setAttribute("stroke-width", "3");
    const text = svgNode(svg, "text");
    text.setAttribute("class", "art-units");
    text.setAttribute("data-part", "product-art-quantity");
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("dominant-baseline", "middle");
    text.setAttribute("y", "1");
    text.setAttribute("font-family", "Nunito, Trebuchet MS, sans-serif");
    text.setAttribute("font-size", "18");
    text.setAttribute("font-weight", "800");
    text.setAttribute("fill", color);
    text.textContent = state.units;
    bubble.append(circle, text);
    anchor.appendChild(bubble);
    svg.appendChild(anchor);
  }
  function addGalleryPersonalization(svg, state, labelTransform) {
    const group = svgNode(svg, "g");
    group.setAttribute("class", "art-on-product");
    group.setAttribute("data-part", "product-art-label");
    group.setAttribute("transform", labelTransform);
    const plate = svgNode(svg, "g") as SVGGElement;
    mountPersonalizationLabelPlate(
      {
        create: (name) => svgNode(svg, name),
        root: svg,
      },
      plate,
      state,
      personalizationPlaceholders(),
    );
    group.appendChild(plate);
    svg.appendChild(group);
    addQuantityBubble(svg, state);
    writeArtCopy(svg, state);
  }
  function svgMatrixTransform(element) {
    const rootMatrix = element.ownerSVGElement?.getScreenCTM();
    const elementMatrix = element.getScreenCTM();
    if (!rootMatrix || !elementMatrix) {
      return null;
    }
    const matrix = rootMatrix.inverse().multiply(elementMatrix);
    return `matrix(${matrix.a} ${matrix.b} ${matrix.c} ${matrix.d} ${matrix.e} ${matrix.f})`;
  }
  function productArtLabelTransform(stage) {
    const productArtLabel = stage.querySelector<SVGGElement>(
      '.product-art-live [data-part="product-art-label"]',
    );
    return (
      productArtLabel?.getAttribute("data-art-transform") ||
      `translate(${ART_GALLERY_LABEL_X_IN_PIXELS} ${ART_GALLERY_LABEL_Y_IN_PIXELS})`
    );
  }
  function syncProductGalleryArt(stage) {
    const state = productArtState();
    const container = stage.querySelector<HTMLElement>('[data-part="product-gallery-art"]');
    if (!state || !container) {
      return;
    }
    let svg = container.querySelector<SVGSVGElement>("svg");
    if (!svg) {
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("data-part", "product-gallery-personalization");
      svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
      svg.setAttribute(
        "viewBox",
        `0 0 ${ART_VIEWBOX_FALLBACK_IN_PIXELS} ${ART_VIEWBOX_HEIGHT_IN_PIXELS}`,
      );
      addGalleryPersonalization(svg, state, productArtLabelTransform(stage));
      container.appendChild(svg);
    } else {
      writeArtCopy(svg, state);
    }
    container.hidden = stage.dataset.galleryActive !== "true";
  }
  function addArtCopy(svg, state) {
    const piece =
      svg.querySelector(".a1") || svg.querySelector("g[class]") || svg.querySelector("g");
    const rects = piece ? [...piece.querySelectorAll("rect")] : [];
    const viewWidth = svg.viewBox.baseVal.width || ART_VIEWBOX_FALLBACK_IN_PIXELS;
    const labelSlot = rects.find((rect) => rect.hasAttribute("data-label-slot"));
    const labelRects = rects.filter((rect) => {
      const width = Number(rect.getAttribute("width")) || 0;
      return width < viewWidth * ART_LABEL_RECT_MAX_VIEWBOX_FRACTION;
    });
    const face =
      labelSlot ||
      labelRects.sort((a, b) => {
        const aw = Number(a.getAttribute("width")) || 0;
        const ah = Number(a.getAttribute("height")) || 0;
        const bw = Number(b.getAttribute("width")) || 0;
        const bh = Number(b.getAttribute("height")) || 0;
        return bw * bh - aw * ah;
      })[0];
    const local = face && face.getAttribute("width");
    const cx = local
      ? Number(face.getAttribute("x") || 0) + Number(face.getAttribute("width")) / CENTER_DIVISOR
      : ART_FALLBACK_X_IN_PIXELS;
    const cy = local
      ? Number(face.getAttribute("y") || 0) +
        Number(face.getAttribute("height")) * ART_LABEL_VERTICAL_RATIO
      : ART_FALLBACK_Y_IN_PIXELS;
    const group = svgNode(svg, "g");
    group.setAttribute("class", "art-on-product");
    group.setAttribute("data-part", "product-art-label");
    group.setAttribute("transform", `translate(${cx} ${cy})`);
    const plate = svgNode(svg, "g") as SVGGElement;
    mountPersonalizationLabelPlate(
      {
        create: (name) => svgNode(svg, name),
        root: svg,
      },
      plate,
      state,
      personalizationPlaceholders(),
    );
    group.appendChild(plate);
    const note = svgNode(svg, "text");
    note.setAttribute("class", "art-note");
    note.setAttribute("text-anchor", "middle");
    note.setAttribute("y", "42");
    note.setAttribute("font-family", "Nunito, Trebuchet MS, sans-serif");
    note.setAttribute("font-size", "11");
    note.setAttribute("font-weight", "800");
    note.setAttribute("fill", "var(--color-rose-530)");
    note.textContent = state.notes || "";
    note.setAttribute("display", state.notes ? "" : "none");
    group.appendChild(note);
    (local ? face.parentNode : svg).appendChild(group);
    const labelTransform = svgMatrixTransform(group);
    if (labelTransform) {
      group.setAttribute("data-art-transform", labelTransform);
    }
    addQuantityBubble(svg, state);
    writeArtCopy(svg, state);
  }
  function scheduleProductArt() {
    const stage = document.querySelector<HTMLElement>(".product-stage");
    if (stage?.dataset.galleryActive === "true") {
      syncProductGalleryArt(stage);
      return;
    }
    const state = productArtState();
    if (!state) {
      return;
    }
    const live = document.querySelector(".product-art-live");
    const key = artKey(state);
    if (live && productArtKey === key) {
      writeArtCopy(live, state);
      return;
    }
    window.clearTimeout(productArtTimer);
    productArtTimer = window.setTimeout(
      () => buildProductArt(state, key),
      PRODUCT_ART_DELAY_IN_MILLISECONDS,
    );
  }
  function initializeProductImageGallery(stage: HTMLElement) {
    const image = stage.querySelector<HTMLImageElement>("img.product-photo");
    const controls = stage.querySelector<HTMLElement>('[data-part="product-image-controls"]');
    const previousButton = stage.querySelector<HTMLButtonElement>(
      '[data-part="previous-product-image"]',
    );
    const nextButton = stage.querySelector<HTMLButtonElement>('[data-part="next-product-image"]');
    if (!image || !controls || !previousButton || !nextButton) {
      return;
    }
    const images = readProductGalleryImages(stage);
    if (!images) {
      return;
    }
    controls.hidden = images.length < PRODUCT_GALLERY_MINIMUM_IMAGE_COUNT;
    bindProductGalleryEvents();
    stage.dataset.imageIndex ||= "0";
  }
  function bindProductGalleryEvents() {
    if (document.documentElement.dataset.productGalleryEventsBound === "true") {
      return;
    }
    document.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      const button = target.closest<HTMLButtonElement>(
        '[data-part="previous-product-image"], [data-part="next-product-image"]',
      );
      const stage = button?.closest<HTMLElement>(".product-stage");
      if (!button || !stage) {
        return;
      }
      moveProductGallery(stage, button.dataset.part === "next-product-image" ? 1 : -1);
    });
    document.documentElement.dataset.productGalleryEventsBound = "true";
  }
  function readProductGalleryImages(stage: HTMLElement): ProductRecord["images"] | null {
    try {
      const images: unknown = JSON.parse(stage.dataset.images || "[]");
      if (
        Array.isArray(images) &&
        images.length > 0 &&
        images.every(
          (image) =>
            typeof image === "object" &&
            image !== null &&
            typeof image.alt === "string" &&
            typeof image.src === "string",
        )
      ) {
        return images as ProductRecord["images"];
      }
    } catch {
      return null;
    }
    return null;
  }
  async function showProductGalleryImage(stage: HTMLElement, index: number) {
    const images = readProductGalleryImages(stage);
    const activeImage = stage.querySelector<HTMLImageElement>('[data-part="active-product-image"]');
    const nextImage = stage.querySelector<HTMLImageElement>('[data-part="product-image-next"]');
    const previousButton = stage.querySelector<HTMLButtonElement>(
      '[data-part="previous-product-image"]',
    );
    const nextButton = stage.querySelector<HTMLButtonElement>('[data-part="next-product-image"]');
    if (!images || !activeImage || !nextImage || !previousButton || !nextButton) {
      return;
    }
    const currentIndex = ((index % images.length) + images.length) % images.length;
    if (stage.dataset.imageChanging === "true") {
      stage.dataset.pendingImageIndex = String(currentIndex);
      return;
    }
    if (currentIndex === Number(stage.dataset.imageIndex)) {
      return;
    }
    const selectedImage = images[currentIndex];
    stage.dataset.galleryActive = "true";
    syncProductGalleryArt(stage);
    window.clearTimeout(productArtTimer);
    stage.querySelector(".product-art-live")?.remove();
    productArtKey = "";
    stage.dataset.imageChanging = "true";
    const selectedSource = assetPath(selectedImage.src);
    const preloadImage = new window.Image();
    preloadImage.loading = "eager";
    preloadImage.src = selectedSource;
    await preloadImage.decode().catch(() => null);
    if (preloadImage.naturalWidth === 0) {
      delete stage.dataset.galleryActive;
      delete stage.dataset.imageChanging;
      delete stage.dataset.pendingImageIndex;
      const galleryArt = stage.querySelector<HTMLElement>('[data-part="product-gallery-art"]');
      if (galleryArt) {
        galleryArt.hidden = true;
      }
      scheduleProductArt();
      return;
    }
    nextImage.removeAttribute("sizes");
    nextImage.removeAttribute("srcset");
    nextImage.src = selectedSource;
    nextImage.alt = selectedImage.alt;
    await nextImage.decode().catch(() => null);
    if (nextImage.naturalWidth === 0) {
      delete stage.dataset.imageChanging;
      delete stage.dataset.pendingImageIndex;
      return;
    }
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    activeImage.dataset.part = "product-image-next";
    nextImage.dataset.part = "active-product-image";
    activeImage.setAttribute("aria-hidden", "true");
    nextImage.removeAttribute("aria-hidden");
    stage.dataset.imageIndex = String(currentIndex);
    await new Promise<void>((resolve) => {
      let transitionTimer = 0;
      const finishTransition = () => {
        window.clearTimeout(transitionTimer);
        activeImage.removeEventListener("transitionend", finishTransition);
        resolve();
      };
      transitionTimer = window.setTimeout(
        finishTransition,
        prefersReducedMotion ? 0 : PRODUCT_GALLERY_TRANSITION_DURATION_IN_MILLISECONDS,
      );
      activeImage.addEventListener("transitionend", finishTransition, {
        once: true,
      });
    });
    delete stage.dataset.imageChanging;
    syncProductGalleryArt(stage);
    const pendingImageIndex = Number(stage.dataset.pendingImageIndex);
    delete stage.dataset.pendingImageIndex;
    if (Number.isInteger(pendingImageIndex) && pendingImageIndex !== currentIndex) {
      void showProductGalleryImage(stage, pendingImageIndex);
    }
  }
  function moveProductGallery(stage: HTMLElement, direction: number) {
    const pendingImageIndex = Number(stage.dataset.pendingImageIndex);
    const currentIndex = Number.isInteger(pendingImageIndex)
      ? pendingImageIndex
      : Number(stage.dataset.imageIndex) || 0;
    showProductGalleryImage(stage, currentIndex + direction);
  }
  async function hydrateProductGallery(stage: HTMLElement) {
    const routeSlug =
      stage.dataset.productRouteSlug ||
      location.pathname
        .split("/")
        .at(-1)
        ?.replace(/\.html$/u, "");
    if (!routeSlug) {
      return;
    }
    const [product, promotionRules] = await Promise.all([
      getProductFromApi(routeSlug),
      getPromotionRulesFromApi(),
    ]);
    dependencies.setCurrentPromotionRules(promotionRules);
    if (!product) {
      return;
    }
    const root = stage.closest<HTMLElement>(".product-detail");
    const title = root?.querySelector(".product-title");
    const description = root?.querySelector(".product-description");
    if (title) {
      title.textContent = product.title;
    }
    if (description) {
      description.textContent = product.description;
    }
    if (root) {
      root.dataset.productCategory = product.categoryId;
      root.dataset.productId = product.id;
      currentProductIdByRouteSlug.set(product.routeSlug, product.id);
      currentProductPieceMixById.set(product.id, product.pieceMix);
      const details = [product.includes, product.finishing, product.differential];
      root.querySelectorAll(".product-specs li").forEach((item, index) => {
        const detail = details[index];
        const strong = item.querySelector("strong");
        if (detail && strong?.nextSibling?.nodeType === Node.TEXT_NODE) {
          strong.nextSibling.textContent = ` ${detail}`;
        }
      });
      const offer = root.querySelector<HTMLElement>(".price-offer");
      if (offer) {
        offer.dataset.productId = product.id;
        offer.dataset.basePiecePrice = String(product.piecePriceInReais);
        const resolved = resolveProductPrice(
          {
            basePriceInReais: product.piecePriceInReais,
            categoryId: product.categoryId,
            productId: product.id,
          },
          dependencies.getCurrentPromotionRules(),
        );
        offer.dataset.piecePrice = String(resolved.finalPriceInReais);
        currentCatalogCategoryByProductId[product.id] = product.categoryId;
        currentPiecePriceByProductId[product.id] = product.piecePriceInReais;
      }
      syncProductPiecePrices();
    }
    stage.dataset.images = JSON.stringify(product.images);
    stage.dataset.imageIndex = "0";
    const firstImage = product.images[0];
    const image = stage.querySelector<HTMLImageElement>("img.product-photo");
    if (firstImage && image) {
      image.src = assetPath(firstImage.src);
      image.alt = firstImage.alt;
      image.hidden = false;
    }
    initializeProductImageGallery(stage);
  }
  async function buildProductArt(state, key) {
    const fresh = productArtState();
    if (!fresh || artKey(fresh) !== key) {
      return;
    }
    const stage = document.querySelector(".product-stage");
    if (!stage || stage.dataset.galleryActive === "true" || !fresh.src) {
      return;
    }
    let raw = productSvgCache.get(fresh.src);
    if (!raw) {
      const response = await fetch(fresh.src);
      if (!response.ok) {
        return;
      }
      raw = await response.text();
      productSvgCache.set(fresh.src, raw);
    }
    const current = productArtState();
    if (stage.dataset.galleryActive === "true" || (current && artKey(current) !== key)) {
      return;
    }
    const doc = new DOMParser().parseFromString(recolorSvgText(raw, fresh.color), "image/svg+xml");
    const svg = doc.documentElement;
    if (!svg || svg.tagName.toLowerCase() !== "svg") {
      return;
    }
    paintSvgBackground(svg, fresh.background);
    svg.querySelectorAll("script").forEach((node) => node.remove());
    svg.setAttribute("class", "product-photo product-art-live");
    svg.setAttribute("data-part", "product-art-live");
    svg.setAttribute("role", "image");
    const artAlt =
      stage.querySelector("img.product-photo")?.getAttribute("alt") ||
      fresh.name ||
      copy.text.kitPreviewLabel;
    svg.setAttribute("aria-label", artAlt);
    const artTitle = document.createElementNS("http://www.w3.org/2000/svg", "title");
    artTitle.textContent = artAlt;
    svg.prepend(artTitle);
    svg.setAttribute("overflow", "hidden");
    stage.querySelector(".product-art-live")?.remove();
    stage.querySelector('[data-part="product-art-container"]')?.appendChild(svg);
    addArtCopy(svg, fresh);
    productArtKey = key;
  }
  return {
    assetPath,
    cartImageSource,
    hydrateProductGallery,
    initializeProductImageGallery,
    scheduleProductArt,
  };
}

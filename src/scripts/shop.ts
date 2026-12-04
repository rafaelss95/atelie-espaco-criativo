import {
  clearMovedTooltips,
  startDisabledTooltips,
  setControlDisabled,
} from "#scripts/disabled-reason.ts";
import { wireUndoToast } from "#scripts/undo-toast.ts";
import { catalogCategoryByProductId } from "#source/catalog-categories.ts";
import { copy } from "#source/copy.ts";
import {
  easyAssemblyDivision,
  formatMixDivision,
  kitMixByProductName,
} from "#source/kit-piece-mix.ts";
import {
  mountPersonalizationLabelPlate,
  syncPersonalizationArtCopy,
} from "#source/personalization-preview-art.ts";
import { formatPersonalizationAgeLabel } from "#source/personalization-preview.ts";
import { PersonalizationThemeKind } from "#source/personalization-theme-kind.ts";
import { resolvePersonalizationThemeKind } from "#source/personalization-themes.ts";
import {
  productPreviewImageSource,
  readProductAccentHex,
  readProductBackgroundHex,
  syncProductPreviewColorVariables,
} from "#source/product-preview-colors.ts";
import { parsePiecePriceAttribute, piecePriceByProductId } from "#source/product-pricing.ts";
import { productIdForRouteSlug } from "#source/products.ts";
import { promotionRules, resolveProductPrice } from "#source/promotions.ts";
import {
  STICKER_PAINT_PROPERTIES,
  STICKER_TONE_HEX,
  nextStickerInstanceSuffix,
  resolveStickerPaintColor,
  stickerAssetPath,
  stickerColorControlKey,
  stickerGraphicClass,
  stickerRasterKey,
  uniquifyStickerSvgIds,
} from "#source/stickers.ts";
import { store } from "#source/store.ts";

const ACTIONS_BELOW_LIMIT_IN_PERCENT = 26;
const ART_LABEL_VERTICAL_RATIO = 0.82;
const BALLERINA_HEAD_CENTER_Y_IN_PIXELS = -4;
const BALLERINA_HEAD_RADIUS_IN_PIXELS = 7;
const BALLERINA_MARK_OFFSET_Y_IN_PIXELS = -30;
const BALLERINA_SKIRT_CENTER_Y_IN_PIXELS = 8;
const BALLERINA_SKIRT_RADIUS_X_IN_PIXELS = 18;
const BALLERINA_SKIRT_RADIUS_Y_IN_PIXELS = 9;
const BUTTERFLY_WING_LEFT_BACK_X_IN_PIXELS = -10;
const BUTTERFLY_WING_LEFT_FRONT_X_IN_PIXELS = -6;
const BUTTERFLY_WING_LEFT_FRONT_Y_IN_PIXELS = -6;
const BUTTERFLY_WING_RIGHT_BACK_X_IN_PIXELS = 10;
const BUTTERFLY_WING_RIGHT_FRONT_X_IN_PIXELS = 6;
const BUTTERFLY_WING_RIGHT_FRONT_Y_IN_PIXELS = -6;
const BUTTERFLY_WING_LAYOUTS = [
  {
    fill: "var(--personalization-accent-butterfly)",
    x: BUTTERFLY_WING_LEFT_BACK_X_IN_PIXELS,
    y: 0,
  },
  {
    fill: "var(--color-rose-460)",
    x: BUTTERFLY_WING_RIGHT_BACK_X_IN_PIXELS,
    y: 0,
  },
  {
    fill: "var(--personalization-accent-unicorn)",
    x: BUTTERFLY_WING_LEFT_FRONT_X_IN_PIXELS,
    y: BUTTERFLY_WING_LEFT_FRONT_Y_IN_PIXELS,
  },
  {
    fill: "var(--personalization-art-gold-pale)",
    x: BUTTERFLY_WING_RIGHT_FRONT_X_IN_PIXELS,
    y: BUTTERFLY_WING_RIGHT_FRONT_Y_IN_PIXELS,
  },
];
const BUTTERFLY_WING_RADIUS_IN_PIXELS = 9;
const ART_FALLBACK_X_IN_PIXELS = 72;
const ART_FALLBACK_Y_IN_PIXELS = 120;
const ART_FONT_MINIMUM_IN_PIXELS = 8;
const ART_FONT_START_IN_PIXELS = 14;
const ART_NOTE_WIDTH_IN_PIXELS = 140;
const ART_VIEWBOX_FALLBACK_IN_PIXELS = 560;
const ART_LABEL_RECT_MAX_VIEWBOX_FRACTION = 0.75;
const BACK_TO_TOP_THRESHOLD_IN_PIXELS = 480;
const BAHIA_HIGH_FREIGHT = 46;
const BAHIA_LOW_FREIGHT = 26;
const BAHIA_POSTAL_MAXIMUM = 48_999_999;
const BAHIA_POSTAL_MINIMUM = 40_000_000;
const BLUE_CHANNEL_START = 4;
const BLUE_HUE_IN_DEGREES = 202;
const BLUE_HUE_MAXIMUM_IN_DEGREES = 235;
const BLUE_HUE_MINIMUM_IN_DEGREES = 180;
const BULK_PACK_QUANTITY = 100;
const CART_CLOSE_FALLBACK_IN_MILLISECONDS = 700;
const CART_ROW_STAGGER_IN_MILLISECONDS = 45;
const CART_ROW_STAGGER_LIMIT = 6;
const CART_TOAST_HIDE_DELAY_IN_MILLISECONDS = 280;
const CEARA_HIGH_FREIGHT = 64;
const CEARA_LOW_FREIGHT = 36;
const CEARA_POSTAL_MAXIMUM = 69_999_999;
const CEARA_POSTAL_MINIMUM = 60_000_000;
const CENTER_DIVISOR = 2;
const CENTRAL_HIGH_FREIGHT = 64;
const CENTRAL_LOW_FREIGHT = 36;
const CENTRAL_POSTAL_MAXIMUM = 79_999_999;
const CENTRAL_POSTAL_MINIMUM = 70_000_000;
const CENTS_PER_REAL = 100;
const CENT_DIGIT_COUNT = 2;
const CHROMA_HALF_DIVISOR = 2;
const COARSE_NUDGE_IN_PERCENT = 5;
const COLOR_CHANNEL_MAXIMUM = 255;
const COPY_NOTICE_DURATION_IN_MILLISECONDS = 1600;
const COUPON_CODE_LENGTH = 24;
const COUPON_FEEDBACK_DELAY_IN_MILLISECONDS = 420;
const DATE_PART_DIGIT_COUNT = 2;
const DINO_EYE_RADIUS_IN_PIXELS = 1.3;
const DINO_EYE_X_IN_PIXELS = 8;
const DISCOUNT_RATE_IN_PERCENT = 95;
const DOWNLOAD_URL_REVOKE_DELAY_IN_MILLISECONDS = 1000;
const DRAG_CLICK_LOCK_IN_MILLISECONDS = 450;
const TOUCH_DRAG_HOLD_IN_MILLISECONDS = 180;
const DRAG_PREVIEW_FALLBACK_IN_PIXELS = 48;
const DRAG_START_SLOP_IN_PIXELS = 3;
const FALLBACK_LINE_WIDTH_IN_PIXELS = 2;
const FILTER_CARD_STAGGER_IN_MILLISECONDS = 55;
const FINE_NUDGE_IN_PERCENT = 1.5;
const FIXED_TIP_GAP_IN_PIXELS = 10;
const FOOTER_REVEAL_DISTANCE_IN_PIXELS = 24;
const SCROLL_END_TAIL_GAP_IN_PIXELS = 8;
const FLOAT_CHROME_FALLBACK_IN_PIXELS = 72;
const SCROLL_END_SNAP_TOLERANCE_IN_PIXELS = 1;
const FLY_ARC_HEIGHT_IN_PIXELS = 160;
const FLY_ARC_MINIMUM_IN_PIXELS = 80;
const FLY_ARC_SPAN_RATIO = 0.22;
const FLY_CURVE_RATIO = 0.42;
const FLY_END_OPACITY = 0.15;
const FLY_MINIMUM_SIZE_IN_PIXELS = 2;
const FLY_TO_CART_DURATION_IN_MILLISECONDS = 980;
const FREIGHT_LOOKUP_FLOOR_IN_MILLISECONDS = 900;
const FULL_CIRCLE_IN_DEGREES = 360;
const GENDER_LIGHTNESS_LIMIT = 0.9;
const GENDER_SATURATION_LIMIT = 0.2;
const GOLD_HUE_IN_DEGREES = 39;
const GREEN_HUE_IN_DEGREES = 152;
const GREEN_HUE_MAXIMUM_IN_DEGREES = 165;
const GREEN_HUE_MINIMUM_IN_DEGREES = 70;
const HEX_COLOR_LENGTH = 6;
const HEX_PAIR_LENGTH = 2;
const HEX_RADIX = 16;
const HUE_BLUE_SHIFT = 4;
const HUE_CYAN_LIMIT = 5;
const HUE_DEGREES_PER_SECTOR = 60;
const HUE_GREEN_LIMIT = 4;
const HUE_GREEN_SHIFT = 2;
const HUE_PAIR_MODULUS = 2;
const HUE_RED_LIMIT = 2;
const HUE_SECTOR_COUNT = 6;
const HUE_YELLOW_LIMIT = 3;
const LARGE_PACK_QUANTITY = 50;
const LAST_ZONE_INDEX = 2;
const LIGHTNESS_DIVISOR = 2;
const LIGHTNESS_MIDPOINT = 0.5;
const LIGHTNESS_SCALE = 2;
const LILAC_HUE_IN_DEGREES = 270;
const MAXIMUM_DAY = 31;
const MAXIMUM_ITEM_QUANTITY = 99;
const MAXIMUM_MONTH = 12;
const MAXIMUM_STICKER_SCALE = 2;
const MEDIA_HAVE_CURRENT_DATA = 2;
const MEDIUM_PACK_QUANTITY = 25;
const MINAS_HIGH_FREIGHT = 60;
const MINAS_LOW_FREIGHT = 34;
const MINAS_POSTAL_MAXIMUM = 39_999_999;
const MINAS_POSTAL_MINIMUM = 30_000_000;
const MINIMUM_ART_SIZE_IN_PIXELS = 2;
const MINIMUM_RASTER_SIZE_IN_PIXELS = 2;
const MINIMUM_STICKER_SCALE = 0.5;
const MONTH_SLICE_END = 4;
const NEAR_ITEM_SPAN_RATIO = 0.1;
const NEUTRAL_SATURATION = 0.14;
const NORTHEAST_HIGH_FREIGHT = 52;
const NORTHEAST_LOW_FREIGHT = 30;
const NORTHEAST_POSTAL_MAXIMUM = 59_999_999;
const NORTHEAST_POSTAL_MINIMUM = 50_000_000;
const OVERLAP_GAP_IN_PIXELS = -6;
const OVERLAP_SHARE = 0.18;
const PAGE_TIP_GAP_IN_PIXELS = 10;
const PALETTE_DRAG_SLOP_IN_PIXELS = 4;
const PALE_LIGHTNESS = 0.96;
const PALE_SATURATION = 0.12;
const PANEL_CLOSE_DELAY_IN_MILLISECONDS = 40;
const PANEL_CLOSE_DURATION_IN_MILLISECONDS = 220;
const PANEL_EXIT_DURATION_IN_MILLISECONDS = 140;
const PANEL_OPEN_DURATION_IN_MILLISECONDS = 280;
const PARTY_DATE_DIGIT_COUNT = 8;
const PARTY_DATE_TEXT_LIMIT = 10;
const PINK_HUE_WRAP_END_IN_DEGREES = 22;
const PINK_HUE_WRAP_START_IN_DEGREES = 300;
const POSITION_SCALE_IN_PERCENT = 100;
const POSTAL_CODE_DIGIT_COUNT = 8;
const POSTAL_CODE_PREFIX_LENGTH = 5;
const PRINCESS_CENTER_RADIUS_IN_PIXELS = 1.8;
const PRINCESS_GEM_RADIUS_IN_PIXELS = 1.6;
const PRINCESS_GEM_Y_IN_PIXELS = 2;
const PRINCESS_LEFT_X_IN_PIXELS = -8;
const PRINCESS_RIGHT_X_IN_PIXELS = 8;
const PROCESS_STEP_STAGGER_IN_MILLISECONDS = 140;
const PRODUCT_ART_DELAY_IN_MILLISECONDS = 30;
const QUANTITY_BUBBLE_INSET_IN_PIXELS = 58;
const REVEAL_STEP_DELAY_IN_MILLISECONDS = 90;
const REVEAL_STEP_DELAY_LIMIT_IN_MILLISECONDS = 450;
const REVEAL_VISIBILITY_RATIO = 0.12;
const RIO_GRANDE_HIGH_FREIGHT = 74;
const RIO_GRANDE_LOW_FREIGHT = 42;
const RIO_GRANDE_POSTAL_MAXIMUM = 99_999_999;
const RIO_GRANDE_POSTAL_MINIMUM = 90_000_000;
const RIO_HIGH_FREIGHT = 62;
const RIO_LOW_FREIGHT = 36;
const RIO_POSTAL_MAXIMUM = 29_999_999;
const RIO_POSTAL_MINIMUM = 20_000_000;
const ROSE_HUE_IN_DEGREES = 338;
const ROW_BAND_RATIO = 0.14;
const SAFARI_FACE_RADIUS_IN_PIXELS = 7;
const SAFARI_FACE_Y_IN_PIXELS = 6;
const SAFARI_SPOT_LEFT_X_IN_PIXELS = -10;
const SAFARI_SPOT_LEFT_Y_IN_PIXELS = -4;
const SAFARI_SPOT_RADIUS_IN_PIXELS = 3;
const SAFARI_SPOT_RIGHT_X_IN_PIXELS = 11;
const SAFARI_SPOT_RIGHT_Y_IN_PIXELS = -3;
const SAFARI_SPOT_TOP_LEFT_X_IN_PIXELS = -3;
const SAFARI_SPOT_TOP_RIGHT_X_IN_PIXELS = 5;
const SAFARI_SPOT_TOP_Y_IN_PIXELS = -9;
const SAO_PAULO_HIGH_FREIGHT = 68;
const SAO_PAULO_LOW_FREIGHT = 38;
const SAO_PAULO_POSTAL_MAXIMUM = 19_999_999;
const SAO_PAULO_POSTAL_MINIMUM = 1_000_000;
const SCALE_STEP = 0.15;
const SCALE_STEP_DOWN = -0.15;
const SCROLL_ANCHOR_GAP_IN_PIXELS = 16;
const SCROLL_END_SLACK_IN_PIXELS = 8;
const SELECTION_VIBRATION_IN_MILLISECONDS = 12;
const SERGIPE_HIGH_FREIGHT = 36;
const SERGIPE_LOW_FREIGHT = 20;
const SERGIPE_POSTAL_MAXIMUM = 49_999_999;
const SERGIPE_POSTAL_MINIMUM = 49_000_000;
const SLOT_BOTTOM_Y_IN_PERCENT = 71;
const SLOT_HIGH_Y_IN_PERCENT = 35;
const SLOT_LEFT_X_IN_PERCENT = 33;
const SLOT_LOW_Y_IN_PERCENT = 66;
const SLOT_MID_Y_IN_PERCENT = 45;
const SLOT_OUTER_LEFT_X_IN_PERCENT = 21;
const SLOT_OUTER_RIGHT_X_IN_PERCENT = 79;
const SLOT_OUTER_Y_IN_PERCENT = 57;
const SLOT_RAISED_Y_IN_PERCENT = 54;
const SLOT_RIGHT_X_IN_PERCENT = 67;
const SMALL_PACK_QUANTITY = 10;
const SOUTH_HIGH_FREIGHT = 70;
const SOUTH_LOW_FREIGHT = 40;
const SOUTH_POSTAL_MAXIMUM = 89_999_999;
const SOUTH_POSTAL_MINIMUM = 80_000_000;
const STAGE_CENTER_IN_PERCENT = 50;
const STAGE_EDGE_PADDING_IN_PIXELS = 6;
const STAGE_HORIZONTAL_INSET_IN_PERCENT = 3;
const STAGE_HORIZONTAL_LIMIT_IN_PERCENT = 97;
const STAGE_VERTICAL_INSET_IN_PERCENT = 5;
const STAGE_VERTICAL_LIMIT_IN_PERCENT = 95;
const STATE_CODE_LENGTH = 2;
const STICKER_RASTER_FALLBACK_IN_PIXELS = 160;
const THEME_TRANSITION_DELAY_IN_MILLISECONDS = 520;
const TIP_CLEARANCE_IN_PIXELS = 16;
const TIP_FALLBACK_HEIGHT_IN_PIXELS = 28;
const TIP_HIDE_DELAY_IN_MILLISECONDS = 160;
const TOUCH_FINGER_OFFSET_IN_PIXELS = 54;
const UNICORN_LEFT_RADIUS_IN_PIXELS = 5;
const UNICORN_LEFT_X_IN_PIXELS = -12;
const UNICORN_LEFT_Y_IN_PIXELS = 4;
const UNICORN_RIGHT_RADIUS_IN_PIXELS = 4;
const UNICORN_RIGHT_X_IN_PIXELS = 12;
const UNICORN_RIGHT_Y_IN_PIXELS = 6;
const WASH_CENTER_X_RATIO = 0.28;
const WASH_CENTER_Y_RATIO = 0.18;
const WASH_COLOR_STOP = 0.58;
const WASH_SATURATION_FLOOR = 0.08;
const WASH_SATURATION_MAXIMUM = 0.7;
const WASH_SATURATION_MINIMUM = 0.2;
const YEAR_SLICE_END = 6;
const ZONE_FAR_SPLIT_IN_PERCENT = 66;
const ZONE_SPLIT_IN_PERCENT = 34;
const createdElement = document.createElement.bind(document);
document.createElement = (tag: string, options?: ElementCreationOptions) => {
  const element = createdElement(tag, options);
  decorateTree(element);
  return element;
};

const createdSvg = document.createElementNS.bind(document);
document.createElementNS = (namespace: string, tag: string) => {
  const element = createdSvg(namespace, tag);
  decorateTree(element);
  return element;
};

const writeAdjacentHtml = Element.prototype.insertAdjacentHTML;
Element.prototype.insertAdjacentHTML = function insertAdjacentHtml(position, html) {
  writeAdjacentHtml.call(this, position, html);
  decorateTree(this);
};

const writeAttribute = Element.prototype.setAttribute;
Element.prototype.setAttribute = function setElementAttribute(name, value) {
  writeAttribute.call(this, name, value);
  if (name === "data-tip" || name === "data-tip-position") {
    markTip(this);
  }
};

const dropAttribute = Element.prototype.removeAttribute;
Element.prototype.removeAttribute = function removeElementAttribute(name) {
  dropAttribute.call(this, name);
  if (name === "data-tip" || name === "data-tip-position") {
    markTip(this);
  }
};

function markTip(element: Element): void {
  element.toggleAttribute("data-tip-mark", element.hasAttribute("data-tip"));
  element.toggleAttribute(
    "data-tip-mark-bottom",
    element.getAttribute("data-tip-position") === "bottom",
  );
}

const innerHtml = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");
if (innerHtml?.set && innerHtml.get) {
  const readInnerHtml = innerHtml.get;
  const writeInnerHtml = innerHtml.set;
  Object.defineProperty(Element.prototype, "innerHTML", {
    configurable: true,
    get() {
      return readInnerHtml.call(this);
    },

    set(value: string) {
      writeInnerHtml.call(this, value);
      decorateTree(this);
    },
  });
}

function decorateTree(root: ParentNode): void {
  const elements: Element[] = [];
  if (root instanceof Element) {
    elements.push(root);
  }
  elements.push(...root.querySelectorAll("*"));
  for (const element of elements) {
    markTip(element);
  }
}

decorateTree(document.documentElement);

function startShop() {
  document.querySelectorAll("[data-part='cart-edge']").forEach((node) => node.remove());
  const cartPanels = [...document.querySelectorAll("[data-part='cart-panel']")];
  const persistedPanel = cartPanels.find(
    (panel) => panel.parentElement === document.documentElement,
  );
  const keptPanel = persistedPanel ?? cartPanels[0];
  for (const panel of cartPanels) {
    if (panel !== keptPanel) {
      panel.remove();
    }
  }
  if (document.body.dataset.shop !== "true") {
    return;
  }
  clearMovedTooltips();
  startDisabledTooltips();
  let isCartReady = false;
  const emptyOrder = copy.text.quickOrderWhatsAppGreeting;
  document.documentElement.style.setProperty(
    "--slate-placeholder",
    `"${copy.text.writeOnBoardPrompt}"`,
  );
  const WHATSAPP_NUMBER = store.whatsapp.number;
  function couponCode() {
    return atob("QkVNVklORE8=");
  }
  const THEME_KEY = "atelie-theme";
  const themeToggle = document.querySelector("[data-part='theme-toggle']");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  function preferredTheme() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function savedTheme() {
    try {
      const value = localStorage.getItem(THEME_KEY);
      return value === "dark" || value === "light" ? value : null;
    } catch {
      return null;
    }
  }
  function applyTheme(theme) {
    const dark = theme === "dark";
    document.documentElement.setAttribute("data-theme", theme);
    if (themeMeta) {
      themeMeta.content = dark
        ? "var(--personalization-art-hero-shadow)"
        : "var(--color-neutral-120)";
    }
    if (!themeToggle) {
      return;
    }
    themeToggle.setAttribute("aria-checked", String(dark));
    themeToggle.setAttribute(
      "aria-label",
      dark ? copy.text.darkModeLabel : copy.text.lightModeLabel,
    );
  }
  applyTheme(savedTheme() || preferredTheme());
  themeToggle?.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) {
      document.documentElement.setAttribute("data-theme-anim", "");
      themeToggle.setAttribute("data-switching", "");
    }
    applyTheme(next);
    if (!reduce) {
      window.setTimeout(() => {
        document.documentElement.removeAttribute("data-theme-anim");
        themeToggle.removeAttribute("data-switching");
      }, THEME_TRANSITION_DELAY_IN_MILLISECONDS);
    }
  });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (!savedTheme()) {
      applyTheme(preferredTheme());
    }
  });
  const heroMotion = document.querySelector(".hero-motion video");
  if (heroMotion && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    heroMotion.removeAttribute("autoplay");
    heroMotion.pause();
  } else if (heroMotion) {
    heroMotion.muted = true;
    heroMotion.defaultMuted = true;
    heroMotion.loop = true;
    heroMotion.playsInline = true;
    const playHero = () => {
      const pending = heroMotion.play();
      if (pending && typeof pending.catch === "function") {
        pending.catch(() => {});
      }
    };
    if (heroMotion.readyState >= MEDIA_HAVE_CURRENT_DATA) {
      playHero();
    } else {
      heroMotion.addEventListener("loadeddata", playHero, { once: true });
    }
  }
  const menuToggle = document.querySelector(".menu-toggle");
  const siteNavigation = document.querySelector(".site-navigation");
  function setMenu(open) {
    menuToggle?.setAttribute("aria-expanded", String(open));
    menuToggle?.setAttribute(
      "aria-label",
      open ? copy.text.closeMenuAriaLabel : copy.text.openMenuAriaLabel,
    );
    siteNavigation?.toggleAttribute("data-open", open);
  }
  menuToggle?.addEventListener("click", () => {
    setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
  });
  const spyLinks = [...(siteNavigation?.querySelectorAll("a[data-scroll]") || [])];
  const spySections = spyLinks
    .map((link) => {
      const id = link.getAttribute("data-scroll");
      return id ? document.querySelector(`[data-part="${id}"]`) : null;
    })
    .filter(Boolean);
  function updateScrollSpy() {
    const marker = 110;
    let current = null;
    const hashId = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (hashId) {
      const hashSection = spySections.find((section) => section.dataset.part === hashId);
      const hashLinked = spyLinks.some((link) => link.getAttribute("data-scroll") === hashId);
      if (hashSection && hashLinked) {
        current = hashSection;
      }
    }
    let bestTop = Number.NEGATIVE_INFINITY;
    if (!current) {
      spySections.forEach((section) => {
        const top = section.getBoundingClientRect().top;
        if (top <= marker && top > bestTop) {
          bestTop = top;
          current = section;
        }
      });
    }
    const scroller = document.querySelector("main");
    const nearBottom = scroller
      ? scroller.scrollTop + scroller.clientHeight >=
        scroller.scrollHeight - SCROLL_END_SLACK_IN_PIXELS
      : false;
    if (!current && nearBottom && spySections.length) {
      current = spySections[spySections.length - 1];
    }
    if (!current && document.querySelector("[data-part='start']")) {
      current = document.querySelector("[data-part='start']");
    }
    spyLinks.forEach((link) => {
      const active = Boolean(current) && link.getAttribute("data-scroll") === current.dataset.part;
      link.toggleAttribute("data-active", active);
      if (active) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
    document
      .querySelector(".header .brand")
      ?.toggleAttribute("data-active", current?.dataset.part === "inicio");
  }
  const pendingScroll = sessionStorage.getItem("scroll-target");
  if (pendingScroll) {
    sessionStorage.removeItem("scroll-target");
    document.querySelector(`[data-part="${pendingScroll}"]`)?.scrollIntoView();
  }
  function scrollMainToPart(id, behavior = "auto") {
    const target = id ? document.querySelector(`[data-part="${id}"]`) : null;
    const scroller = document.querySelector("main");
    if (!target || !scroller || !scroller.contains(target)) {
      return false;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const header = document.querySelector(".header");
    const offset = header ? header.offsetHeight : 0;
    const top =
      scroller.scrollTop +
      target.getBoundingClientRect().top -
      offset -
      SCROLL_ANCHOR_GAP_IN_PIXELS;
    scroller.scrollTo({
      behavior: reduce ? "auto" : behavior,
      top: Math.max(0, top),
    });
    return true;
  }
  const HASH_SCROLL_SPY_INSTANT_RETRY_IN_MILLISECONDS = 0;
  const HASH_SCROLL_SPY_SHORT_RETRY_IN_MILLISECONDS = 50;
  const HASH_SCROLL_SPY_LONG_RETRY_IN_MILLISECONDS = 150;
  const HASH_SCROLL_SPY_RETRY_DELAYS_IN_MILLISECONDS = [
    HASH_SCROLL_SPY_INSTANT_RETRY_IN_MILLISECONDS,
    HASH_SCROLL_SPY_SHORT_RETRY_IN_MILLISECONDS,
    HASH_SCROLL_SPY_LONG_RETRY_IN_MILLISECONDS,
  ];
  function applyHomeHashScroll() {
    const id = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (!id || document.querySelector(`[data-part="${id}"]`)?.classList.contains("product-card")) {
      return;
    }
    const linked = spyLinks.some((link) => link.getAttribute("data-scroll") === id);
    if (!linked) {
      return;
    }
    const syncHashSpy = () => {
      scrollMainToPart(id);
      updateScrollSpy();
    };
    syncHashSpy();
    HASH_SCROLL_SPY_RETRY_DELAYS_IN_MILLISECONDS.forEach((delay) => {
      window.setTimeout(syncHashSpy, delay);
    });
  }
  updateScrollSpy();
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(applyHomeHashScroll);
  });
  window.addEventListener("hashchange", () => {
    applyHomeHashScroll();
  });
  document.querySelector("main")?.addEventListener("scroll", updateScrollSpy, { passive: true });
  siteNavigation?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      setMenu(false);
    });
  });
  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-scroll]");
    if (!link || link.dataset.part === "to-top") {
      return;
    }
    const id = link.getAttribute("data-scroll") || "";
    const target = id ? document.querySelector(`[data-part="${id}"]`) : null;
    const scroller = document.querySelector("main");
    if (!target || !scroller || !scroller.contains(target)) {
      if (id) {
        sessionStorage.setItem("scroll-target", id);
      }
      return;
    }
    event.preventDefault();
    scrollMainToPart(link.getAttribute("data-scroll") || "", "smooth");
    window.requestAnimationFrame(updateScrollSpy);
  });
  const revealElements = document.querySelectorAll("[data-animate]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STAGGER_SELECTOR = [
    ".section-head",
    ".product-card",
    ".composer-side",
    ".composer-main",
    ".about-copy",
    ".value-item",
    ".process-card",
    ".testimonial-card",
    ".faq-item",
    ".contact-copy",
    ".contact-form",
  ].join(",");
  const REVEAL_DIRECTION = {
    ".about-copy": "left",
    ".contact-copy": "left",
    ".contact-form": "right",
    ".process-card": "stack",
    ".product-card": "pop",
    ".testimonial-card": "pop",
  };
  function directionFor(element) {
    for (const [selector, direction] of Object.entries(REVEAL_DIRECTION)) {
      if (element.matches(selector)) {
        return direction;
      }
    }
    return "up";
  }
  function prepareStaggerItems() {
    revealElements.forEach((section) => {
      const items = Array.from(section.querySelectorAll(STAGGER_SELECTOR)).filter(
        (element) => !element.closest("[data-reveal-item]"),
      );
      items.forEach((element) => {
        element.setAttribute("data-reveal-item", "");
        const direction = directionFor(element);
        if (direction !== "up") {
          element.dataset.animate = direction;
        }
      });
    });
  }
  function _settleRevealItem() {}
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.setAttribute("data-visible", ""));
    document
      .querySelectorAll("[data-reveal-item]")
      .forEach((element) => element.setAttribute("data-in", ""));
  } else {
    prepareStaggerItems();
    let processOrder = 0;
    const revealObserver = new IntersectionObserver(
      (entries) => {
        let order = 0;
        entries
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top ||
              a.boundingClientRect.left - b.boundingClientRect.left,
          )
          .forEach((entry) => {
            const element = entry.target;
            const shown = element.hasAttribute("data-reveal-item") ? "data-in" : "data-visible";
            if (!entry.isIntersecting || element.hasAttribute(shown)) {
              return;
            }
            if (
              element.hasAttribute("data-reveal-item") &&
              !element.style.getPropertyValue("--reveal-delay")
            ) {
              const delay = element.classList.contains("process-card")
                ? processOrder++ * PROCESS_STEP_STAGGER_IN_MILLISECONDS
                : Math.min(
                    order++ * REVEAL_STEP_DELAY_IN_MILLISECONDS,
                    REVEAL_STEP_DELAY_LIMIT_IN_MILLISECONDS,
                  );
              element.style.setProperty("--reveal-delay", `${delay}ms`);
            }
            element.setAttribute(shown, "");
            revealObserver.unobserve(element);
          });
      },
      {
        rootMargin: copy.text.clipboardInsetShadow,
        threshold: REVEAL_VISIBILITY_RATIO,
      },
    );
    revealElements.forEach((element) => revealObserver.observe(element));
    document
      .querySelectorAll("[data-reveal-item]")
      .forEach((element) => revealObserver.observe(element));
  }
  const filterChips = document.querySelectorAll("[data-filter]");
  const productCards = document.querySelectorAll(".product-card");
  function applyFilter(category) {
    filterChips.forEach((chip) => {
      const isMatch = chip.getAttribute("data-filter") === category;
      chip.toggleAttribute("data-active", isMatch);
      chip.setAttribute("aria-selected", String(isMatch));
    });
    let visibleIndex = 0;
    productCards.forEach((card) => {
      const cardCat = card.getAttribute("data-category");
      const shouldShow = category === "todos" || cardCat === category;
      if (shouldShow) {
        card.hidden = false;
        card.removeAttribute("data-filtering");
        void card.offsetWidth;
        card.style.animationDelay = `${visibleIndex * FILTER_CARD_STAGGER_IN_MILLISECONDS}ms`;
        card.setAttribute("data-filtering", "");
        visibleIndex++;
      } else {
        card.hidden = true;
        card.removeAttribute("data-filtering");
      }
    });
  }
  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const category = chip.getAttribute("data-filter") || "todos";
      applyFilter(category);
    });
  });
  function openProductFromHash() {
    const id = decodeURIComponent(location.hash.replace(/^#/, ""));
    const card = id ? document.querySelector(`[data-part="${id}"]`) : null;
    if (!card || !card.classList.contains("product-card")) {
      return;
    }
    applyFilter("todos");
    card.scrollIntoView({ block: "center" });
  }
  window.addEventListener("hashchange", openProductFromHash);
  window.addEventListener("pageshow", () => {
    if (!productCards.length) {
      return;
    }
    const active = document.querySelector("[data-filter][data-active]");
    applyFilter(active?.getAttribute("data-filter") || "todos");
  });
  openProductFromHash();
  function copyText(text) {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.left = "-9999px";
    document.body.appendChild(field);
    field.select();
    let isCopied = false;
    try {
      isCopied = document.execCommand("copy");
    } catch {
      isCopied = false;
    }
    field.remove();
    if (isCopied) {
      return Promise.resolve();
    }
    if (navigator.clipboard?.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return Promise.reject(new Error("clipboard"));
  }
  document.querySelectorAll(".button[data-slot='share']").forEach((link) => {
    const target = link.dataset.share
      ? new URL(link.dataset.share, location.href).href
      : location.href;
    const text = copy.text.shareKitGreeting + target;
    link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  });
  document.querySelectorAll(".product-copy").forEach((button) => {
    const label = button.textContent;
    button.addEventListener("click", async () => {
      const sharedTarget = button.dataset.copy || "";
      const url = new URL(sharedTarget || location.href, location.href);
      if (sharedTarget && !sharedTarget.includes("/")) {
        url.hash = sharedTarget;
      }
      try {
        await copyText(url.toString());
        button.textContent = copy.text.copiedToast;
      } catch {
        if (sharedTarget.includes("/")) {
          location.href = sharedTarget;
        } else if (sharedTarget) {
          location.hash = sharedTarget;
        }
        button.textContent = copy.text.linkInBarLabel;
      }
      window.setTimeout(() => {
        button.textContent = label;
      }, COPY_NOTICE_DURATION_IN_MILLISECONDS);
    });
  });
  const composerStage = document.querySelector("[data-part='composer-stage']");
  const stickerGrid = document.querySelector("[data-part='sticker-grid']");
  const composerSend = document.querySelector("[data-part='composer-send']");
  if (composerStage) {
    let pendingComposerDrag = null;
    let items = [];
    let uid = 0;
    let selectedId = null;
    const selectedIds = new Set();
    const history = [];
    const MAX_HISTORY = 30;
    const SLOTS = [
      [STAGE_CENTER_IN_PERCENT, SLOT_RAISED_Y_IN_PERCENT],
      [SLOT_LEFT_X_IN_PERCENT, SLOT_MID_Y_IN_PERCENT],
      [SLOT_RIGHT_X_IN_PERCENT, SLOT_MID_Y_IN_PERCENT],
      [SLOT_LEFT_X_IN_PERCENT, SLOT_LOW_Y_IN_PERCENT],
      [SLOT_RIGHT_X_IN_PERCENT, SLOT_LOW_Y_IN_PERCENT],
      [STAGE_CENTER_IN_PERCENT, SLOT_HIGH_Y_IN_PERCENT],
      [STAGE_CENTER_IN_PERCENT, SLOT_BOTTOM_Y_IN_PERCENT],
      [SLOT_OUTER_LEFT_X_IN_PERCENT, SLOT_OUTER_Y_IN_PERCENT],
      [SLOT_OUTER_RIGHT_X_IN_PERCENT, SLOT_OUTER_Y_IN_PERCENT],
      [STAGE_CENTER_IN_PERCENT, STAGE_CENTER_IN_PERCENT],
    ];
    let spawnIndex = 0;
    const BACKGROUND_LABELS = {
      azul: copy.text.themePaletteBlueSilver,
      dourado: copy.text.themePaletteNeutralGold,
      lilas: copy.text.themePaletteLilacRose,
      rosa: copy.text.themePalettePinkGold,
      verde: copy.text.themePaletteGreenGold,
    };
    const COLOR_LABELS = {
      azul: copy.text.colorBlue,
      dourado: copy.text.colorGold,
      lilas: copy.text.colorLilac,
      rosa: copy.text.colorPink,
      verde: copy.text.colorGreen,
    };
    const HINT_ALL = copy.text.themeColorPaintsAllElements;
    const HINT_ONE = copy.text.themeColorPaintsSelectedOnly;
    let elementColor = "rosa";
    const colorHint = document.querySelector("[data-part='composer-color-hint']");
    const OFF_SCREEN_PROBE_LEFT_IN_REM = "-100rem";
    const stickerSvgCache = new Map();
    const stickerSvgReady = new Map();
    async function loadStickerSvg(type) {
      if (stickerSvgCache.has(type)) {
        return stickerSvgCache.get(type);
      }
      if (!stickerSvgReady.has(type)) {
        stickerSvgReady.set(
          type,
          (async () => {
            const response = await fetch(stickerAssetPath(type));
            if (!response.ok) {
              throw new Error("sticker");
            }
            const svg = await response.text();
            stickerSvgCache.set(type, svg);
            stickerSvgReady.delete(type);
            return svg;
          })().catch((error) => {
            stickerSvgReady.delete(type);
            throw error;
          }),
        );
      }
      return stickerSvgReady.get(type);
    }
    function paintPaletteStickerGraphic(graphic, type, tone) {
      if (!(graphic instanceof HTMLElement)) {
        return;
      }
      setStickerTone(graphic, tone);
      void loadStickerSvg(type)
        .then((markup) => {
          graphic.innerHTML = uniquifyStickerSvgIds(
            resolveStickerSvg(markup, tone),
            nextStickerInstanceSuffix(),
          );
        })
        .catch(() => {});
    }
    function mountStickerGraphic(graphic, type) {
      void loadStickerSvg(type)
        .then((svg) => {
          graphic.innerHTML = uniquifyStickerSvgIds(svg, nextStickerInstanceSuffix());
        })
        .catch(() => {});
    }
    function setStickerTone(graphic, tone) {
      const block = graphic.closest(".composer-block");
      const item = graphic.closest(".composer-item");
      if (typeof tone === "string" && tone.startsWith("#")) {
        graphic.className = "sticker-graphic sticker-tone-custom";
        graphic.style.setProperty("--composer-sticker-hex", tone);
        if (block instanceof HTMLElement) {
          block.style.setProperty("--composer-sticker-hex", tone);
          block.setAttribute("data-sticker-hex", "");
        }
        if (item instanceof HTMLElement) {
          item.style.setProperty("--composer-sticker-hex", tone);
        }
      } else {
        graphic.style.removeProperty("--composer-sticker-hex");
        if (block instanceof HTMLElement) {
          block.style.removeProperty("--composer-sticker-hex");
          block.removeAttribute("data-sticker-hex");
        }
        if (item instanceof HTMLElement) {
          item.style.removeProperty("--composer-sticker-hex");
        }
        graphic.className = stickerGraphicClass(tone);
      }
      const button = graphic.closest(".sticker");
      if (button instanceof HTMLElement) {
        button.dataset.stickerTone = tone;
      }
    }
    function resolveStickerSvg(svg, tone) {
      const probe = document.createElement("div");
      probe.className = stickerGraphicClass(tone);
      probe.hidden = true;
      probe.style.position = "absolute";
      probe.style.left = OFF_SCREEN_PROBE_LEFT_IN_REM;
      document.body.appendChild(probe);
      const styles = getComputedStyle(probe);
      let painted = svg;
      for (const property of STICKER_PAINT_PROPERTIES) {
        const value = styles.getPropertyValue(property).trim();
        if (value.length > 0) {
          painted = painted.replaceAll(`var(${property})`, value);
        }
      }
      probe.remove();
      return painted;
    }
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const findItem = (id) => items.find((entry) => entry.id === id);
    const nodeFor = (id) => composerStage.querySelector(`.composer-item[data-id="${id}"]`);
    function snapshot() {
      history.push(JSON.stringify(items));
      if (history.length > MAX_HISTORY) {
        history.shift();
      }
    }
    function setHint() {
      composerStage.toggleAttribute("data-items", items.length > 0);
    }
    const fixedTip = document.createElement("div");
    fixedTip.className = "fixed-tip";
    fixedTip.setAttribute("aria-hidden", "true");
    fixedTip.hidden = true;
    document.body.appendChild(fixedTip);
    let tipButton = null;
    function placeFixedTip() {
      if (!tipButton || fixedTip.hidden) {
        return;
      }
      const rect = tipButton.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) {
        fixedTip.hidden = true;
        return;
      }
      const below = tipButton.closest(".item-actions")?.hasAttribute("data-below");
      fixedTip.dataset.position = below ? "bottom" : "top";
      fixedTip.style.left = `${rect.left + rect.width / CENTER_DIVISOR}px`;
      fixedTip.style.top = below
        ? `${rect.bottom + FIXED_TIP_GAP_IN_PIXELS}px`
        : `${rect.top - FIXED_TIP_GAP_IN_PIXELS}px`;
    }
    function showFixedTip(button) {
      tipButton = button;
      fixedTip.textContent = button.getAttribute("data-tip") || "";
      fixedTip.hidden = false;
      placeFixedTip();
      showTipElement(fixedTip);
    }
    function hideFixedTip(button) {
      if (button && tipButton !== button) {
        return;
      }
      tipButton = null;
      hideTipElement(fixedTip);
    }
    function positionActions(item, element) {
      const actions = element.querySelector(".item-actions");
      if (!actions) {
        return;
      }
      actions.toggleAttribute("data-below", item.y < ACTIONS_BELOW_LIMIT_IN_PERCENT);
      actions.style.setProperty("--action-shift", "0px");
      if (!element.hasAttribute("data-selected")) {
        return;
      }
      const stageRect = composerStage.getBoundingClientRect();
      const rect = actions.getBoundingClientRect();
      let shift = 0;
      if (rect.left < stageRect.left + STAGE_EDGE_PADDING_IN_PIXELS) {
        shift = stageRect.left + STAGE_EDGE_PADDING_IN_PIXELS - rect.left;
      } else if (rect.right > stageRect.right - STAGE_EDGE_PADDING_IN_PIXELS) {
        shift = stageRect.right - STAGE_EDGE_PADDING_IN_PIXELS - rect.right;
      }
      actions.style.setProperty("--action-shift", `${shift / (item.scale || 1)}px`);
      if (tipButton && actions.contains(tipButton)) {
        placeFixedTip();
      }
    }
    composerStage.addEventListener("pointerover", (event) => {
      const button = event.target.closest?.(".item-actions button[data-tip]");
      if (!button || !composerStage.contains(button)) {
        return;
      }
      showFixedTip(button);
    });
    composerStage.addEventListener("pointerout", (event) => {
      const button = event.target.closest?.(".item-actions button[data-tip]");
      if (!button) {
        return;
      }
      if (event.relatedTarget && button.contains(event.relatedTarget)) {
        return;
      }
      hideFixedTip(button);
    });
    composerStage.addEventListener("focusin", (event) => {
      const button = event.target.closest?.(".item-actions button[data-tip]");
      if (button) {
        showFixedTip(button);
      }
    });
    composerStage.addEventListener("focusout", (event) => {
      const button = event.target.closest?.(".item-actions button[data-tip]");
      if (!button) {
        return;
      }
      if (event.relatedTarget && button.contains(event.relatedTarget)) {
        return;
      }
      hideFixedTip(button);
    });
    window.addEventListener("scroll", placeFixedTip, {
      capture: true,
      passive: true,
    });
    window.addEventListener("resize", placeFixedTip);
    function chosenItems() {
      return items.filter((item) => selectedIds.has(item.id));
    }
    function paintSelection() {
      composerStage.toggleAttribute("data-multi", selectedIds.size > 1);
      composerStage.querySelectorAll(".composer-item").forEach((element) => {
        element.toggleAttribute("data-selected", selectedIds.has(Number(element.dataset.id)));
      });
      if (!selectedIds.has(selectedId)) {
        selectedId = chosenItems()[0]?.id ?? null;
      }
      const item = findItem(selectedId);
      const element = item && selectedIds.size === 1 ? nodeFor(selectedId) : null;
      if (item && element) {
        positionActions(item, element);
      }
      syncColorControls();
    }
    function select(id) {
      selectedIds.clear();
      if (id != null) {
        selectedIds.add(id);
      }
      selectedId = id;
      paintSelection();
    }
    function toggleSelect(id) {
      if (selectedIds.has(id)) {
        selectedIds.delete(id);
      } else {
        selectedIds.add(id);
      }
      selectedId = selectedIds.has(id) ? id : (chosenItems()[0]?.id ?? null);
      paintSelection();
    }
    function setSelection(ids) {
      selectedIds.clear();
      ids.forEach((id) => selectedIds.add(id));
      selectedId = chosenItems()[0]?.id ?? null;
      paintSelection();
    }
    function syncBackgroundControls() {
      const chosen = composerStage.dataset.background || "rosa";
      document
        .querySelectorAll("[data-part='composer-background-row'] .color-dot")
        .forEach((swatch) => {
          const on = swatch.dataset.background === chosen;
          swatch.toggleAttribute("data-active", on);
          swatch.setAttribute("aria-pressed", String(on));
        });
    }
    function syncColorControls() {
      const chosen = chosenItems();
      const same = chosen.length > 0 && chosen.every((entry) => entry.color === chosen[0].color);
      let active = null;
      if (chosen.length === 0) {
        active = elementColor;
      } else if (same) {
        active = chosen[0].color;
      }
      document.querySelectorAll("[data-part='composer-color-row'] .color-dot").forEach((swatch) => {
        const color = (swatch.dataset.color || "").toLowerCase();
        const activeName = active == null ? "" : String(active).toLowerCase();
        const on =
          activeName.length > 0 &&
          stickerColorControlKey(color) === stickerColorControlKey(activeName);
        swatch.toggleAttribute("data-active", on);
        swatch.setAttribute("aria-pressed", String(on));
      });
      const primaryPicker = document.querySelector("[data-part='composer-color-row']");
      const primaryCustom = primaryPicker && primaryPicker.querySelector(".color-custom");
      if (primaryCustom) {
        const anyPresetActive = primaryPicker.querySelector(".color-dot[data-active]") != null;
        const activeText = active == null ? "" : String(active).toLowerCase();
        const primaryHex = colorToHex(STICKER_TONE_HEX[activeText] || activeText);
        primaryCustom.toggleAttribute("data-active", active != null && !anyPresetActive);
        if (active != null) {
          primaryCustom.setAttribute("data-tip", primaryHex.toUpperCase());
          const primaryHexLabel = primaryCustom.querySelector(".color-hex");
          if (primaryHexLabel) {
            primaryHexLabel.textContent = primaryHex.toUpperCase();
          }
        }
      }
      if (colorHint) {
        let hintText = HINT_ALL;
        if (chosen.length > 1) {
          hintText = copy.text.themeColorPaintsMultiSelection;
        } else if (chosen.length === 1) {
          hintText = HINT_ONE;
        }
        colorHint.textContent = hintText;
      }
    }
    function applyItemColor(item, color) {
      item.color = color;
      const element = nodeFor(item.id);
      if (!element) {
        return;
      }
      element.dataset.color = color;
      if (item.type !== "text") {
        item.src = stickerAssetPath(item.type);
        const graphic = element.querySelector(".sticker-graphic");
        if (graphic) {
          setStickerTone(graphic, color);
        }
        primeRaster(item.type, color).catch(() => {});
      }
    }
    function removeItem(item) {
      snapshot();
      items = items.filter((entry) => entry.id !== item.id);
      nodeFor(item.id)?.remove();
      selectedIds.delete(item.id);
      selectedId = chosenItems()[0]?.id ?? null;
      setHint();
      updateSend();
      paintSelection();
      syncComposerActions();
    }
    function scaleItem(item, delta) {
      const element = nodeFor(item.id);
      if (!element) {
        return;
      }
      snapshot();
      item.scale = clamp(item.scale + delta, MINIMUM_STICKER_SCALE, MAXIMUM_STICKER_SCALE);
      element.style.setProperty("--scale", item.scale);
      positionActions(item, element);
      updateSend();
    }
    function createNode(item) {
      const element = document.createElement("div");
      element.className = "composer-item";
      if (item.type === "text") {
        element.setAttribute("data-item-text", "");
      }
      element.dataset.id = item.id;
      element.dataset.color = item.color;
      element.tabIndex = 0;
      element.setAttribute("role", "group");
      element.setAttribute(
        "aria-label",
        `${item.type === "text" ? copy.text.boardMessagePrefix + item.text : item.label}${copy.text.boardKeyboardHints}`,
      );
      element.style.left = `${item.x}%`;
      element.style.top = `${item.y}%`;
      element.style.setProperty("--scale", item.scale);
      if (item.type === "text") {
        const span = document.createElement("span");
        span.className = "item-text";
        span.textContent = item.text;
        span.contentEditable = "true";
        span.setAttribute("role", "textbox");
        span.setAttribute("aria-label", copy.text.messageOnArtLabel);
        span.addEventListener("pointerdown", (event) => {
          event.stopPropagation();
          span.focus();
        });
        span.addEventListener("input", () => {
          item.text = span.textContent.replace(/\s+/g, " ").replace(/^\s|\s$/g, "");
          element.toggleAttribute("data-writing", document.activeElement === span);
          updateSend();
        });
        let textBeforeEdit = item.text;
        span.addEventListener("focus", () => {
          element.setAttribute("data-writing", "");
          textBeforeEdit = item.text;
          snapshot();
        });
        span.addEventListener("blur", () => {
          element.removeAttribute("data-writing");
          if (item.text === textBeforeEdit) {
            history.pop();
          }
          syncComposerActions();
        });
        element.appendChild(span);
      } else {
        const graphic = document.createElement("div");
        setStickerTone(graphic, item.color);
        graphic.setAttribute("aria-hidden", "true");
        mountStickerGraphic(graphic, item.type);
        element.appendChild(graphic);
      }
      const actions = document.createElement("span");
      actions.className = "item-actions";
      actions.innerHTML =
        copy.text.themeIncreaseButtonHtml +
        copy.text.themeDecreaseButtonHtml +
        copy.text.themeDeleteButtonHtml;
      element.appendChild(actions);
      element.addEventListener("animationend", () => element.removeAttribute("data-new"));
      element.addEventListener("pointerdown", (event) => {
        if (event.target.closest(".item-actions, .item-text")) {
          return;
        }
        if (event.pointerType === "mouse" && event.button !== 0) {
          return;
        }
        event.preventDefault();
        element.focus({ preventScroll: true });
        if (event.altKey) {
          toggleSelect(item.id);
          return;
        }
        const keepGroup = selectedIds.has(item.id) && selectedIds.size > 1;
        if (!keepGroup) {
          select(item.id);
        }
        snapshot();
        const rect = composerStage.getBoundingClientRect();
        const startX = event.clientX;
        const startY = event.clientY;
        const originX = item.x;
        const originY = item.y;
        const group = keepGroup
          ? chosenItems().map((entry) => ({
              element: nodeFor(entry.id),
              entry,
              x: entry.x,
              y: entry.y,
            }))
          : null;
        const pointerId = event.pointerId;
        let hasMoved = false;
        try {
          element.setPointerCapture(pointerId);
        } catch {}
        const move = (ev) => {
          if (ev.pointerId !== pointerId) {
            return;
          }
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          if (!hasMoved && Math.hypot(dx, dy) < DRAG_START_SLOP_IN_PIXELS) {
            return;
          }
          if (!hasMoved) {
            hasMoved = true;
            element.setAttribute("data-dragging", "");
            document.body.setAttribute("data-composer-dragging", "");
          }
          if (group) {
            group.forEach((part) => {
              part.entry.x = clamp(
                part.x + (dx / rect.width) * POSITION_SCALE_IN_PERCENT,
                STAGE_HORIZONTAL_INSET_IN_PERCENT,
                STAGE_HORIZONTAL_LIMIT_IN_PERCENT,
              );
              part.entry.y = clamp(
                part.y + (dy / rect.height) * POSITION_SCALE_IN_PERCENT,
                STAGE_VERTICAL_INSET_IN_PERCENT,
                STAGE_VERTICAL_LIMIT_IN_PERCENT,
              );
              if (!part.element) {
                return;
              }
              part.element.style.left = `${part.entry.x}%`;
              part.element.style.top = `${part.entry.y}%`;
            });
            return;
          }
          item.x = clamp(
            originX + (dx / rect.width) * POSITION_SCALE_IN_PERCENT,
            STAGE_HORIZONTAL_INSET_IN_PERCENT,
            STAGE_HORIZONTAL_LIMIT_IN_PERCENT,
          );
          item.y = clamp(
            originY + (dy / rect.height) * POSITION_SCALE_IN_PERCENT,
            STAGE_VERTICAL_INSET_IN_PERCENT,
            STAGE_VERTICAL_LIMIT_IN_PERCENT,
          );
          element.style.left = `${item.x}%`;
          element.style.top = `${item.y}%`;
          positionActions(item, element);
        };
        const up = (ev) => {
          if (ev.pointerId !== pointerId) {
            return;
          }
          element.removeEventListener("pointermove", move);
          element.removeEventListener("pointerup", up);
          element.removeEventListener("pointercancel", up);
          element.removeAttribute("data-dragging");
          document.body.removeAttribute("data-composer-dragging");
          if (!moved) {
            history.pop();
          }
          updateSend();
        };
        element.addEventListener("pointermove", move);
        element.addEventListener("pointerup", up);
        element.addEventListener("pointercancel", up);
      });
      element.addEventListener("keydown", (event) => {
        if (event.target !== element) {
          return;
        }
        const step = event.shiftKey ? COARSE_NUDGE_IN_PERCENT : FINE_NUDGE_IN_PERCENT;
        const moves = {
          ArrowDown: [0, step],
          ArrowLeft: [-step, 0],
          ArrowRight: [step, 0],
          ArrowUp: [0, -step],
        };
        if (moves[event.key]) {
          event.preventDefault();
          snapshot();
          item.x = clamp(
            item.x + moves[event.key][0],
            STAGE_HORIZONTAL_INSET_IN_PERCENT,
            STAGE_HORIZONTAL_LIMIT_IN_PERCENT,
          );
          item.y = clamp(
            item.y + moves[event.key][1],
            STAGE_VERTICAL_INSET_IN_PERCENT,
            STAGE_VERTICAL_LIMIT_IN_PERCENT,
          );
          element.style.left = `${item.x}%`;
          element.style.top = `${item.y}%`;
          select(item.id);
          updateSend();
        } else {
          switch (event.key) {
            case "Delete": {
              event.preventDefault();
              removeItem(item);
              break;
            }
            case "Backspace": {
              event.preventDefault();
              removeItem(item);
              break;
            }
            case "+": {
              scaleItem(item, SCALE_STEP);
              break;
            }
            case "=": {
              scaleItem(item, SCALE_STEP);
              break;
            }
            case "-": {
              scaleItem(item, SCALE_STEP_DOWN);
              break;
            }
          }
        }
      });
      actions.addEventListener("click", (event) => {
        const action = event.target.closest("button")?.dataset.action;
        if (!action) {
          return;
        }
        event.stopPropagation();
        if (action === "delete") {
          removeItem(item);
        } else {
          scaleItem(item, action === "inc" ? SCALE_STEP : SCALE_STEP_DOWN);
        }
      });
      return element;
    }
    function _flashPreview() {}
    function addItem(data, x, y) {
      const _first = items.length === 0;
      snapshot();
      const slot = SLOTS[spawnIndex % SLOTS.length];
      const item = {
        color: elementColor,
        id: ++uid,
        label: data.label || "",
        scale: 1,
        src: data.type === "text" ? "" : stickerAssetPath(data.type),
        text: data.text || "",
        type: data.type,
        x:
          x == null
            ? slot[0]
            : clamp(x, STAGE_HORIZONTAL_INSET_IN_PERCENT, STAGE_HORIZONTAL_LIMIT_IN_PERCENT),
        y:
          y == null
            ? slot[1]
            : clamp(y, STAGE_VERTICAL_INSET_IN_PERCENT, STAGE_VERTICAL_LIMIT_IN_PERCENT),
      };
      spawnIndex++;
      items.push(item);
      const node = createNode(item);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        node.setAttribute("data-new", "");
      }
      composerStage.appendChild(node);
      select(item.id);
      setHint();
      updateSend();
      syncComposerActions();
      primeStageRasters();
    }
    function renderAll() {
      composerStage.querySelectorAll(".composer-item").forEach((element) => element.remove());
      items.forEach((item) => {
        item.color ||= elementColor;
        if (item.type !== "text") {
          item.src = stickerAssetPath(item.type);
        }
        composerStage.appendChild(createNode(item));
      });
      setHint();
      updateSend();
      syncColorControls();
      syncBackgroundControls();
      syncComposerActions();
      primeStageRasters();
    }
    const composerRoot = composerStage.closest(".composer");
    function syncComposerElementColor(paint) {
      if (!(composerRoot instanceof HTMLElement)) {
        return;
      }
      if (paint.startsWith("#")) {
        composerRoot.style.setProperty("--composer-element-hex", paint);
      } else {
        composerRoot.style.removeProperty("--composer-element-hex");
      }
      composerRoot.dataset.elementColor = paint.startsWith("#") ? "custom" : paint;
    }
    function paintStickerPalette(paint) {
      stickerGrid?.querySelectorAll(".sticker").forEach((button) => {
        const graphic = button.querySelector(".sticker-graphic");
        if (graphic && button.dataset.type) {
          paintPaletteStickerGraphic(graphic, button.dataset.type, paint);
        }
      });
    }
    function applyElementColor(color) {
      const paint = resolveStickerPaintColor(color);
      const chosen = chosenItems();
      const targets = chosen.length ? chosen : items;
      if (targets.length) {
        snapshot();
      }
      elementColor = paint;
      composerStage.dataset.elcolor = paint;
      syncComposerElementColor(paint);
      paintStickerPalette(paint);
      targets.forEach((target) => applyItemColor(target, paint));
      syncColorControls();
      updateSend();
      syncComposerActions();
      primeStageRasters();
    }
    function itemTitle(item) {
      if (item.type === "text") {
        return `${copy.text.boardTextQuotePrefix + item.text}"`;
      }
      const color = (COLOR_LABELS[item.color] || item.color).toLowerCase();
      return `${item.label} (${color})`;
    }
    function zoneAxis(value) {
      if (value < ZONE_SPLIT_IN_PERCENT) {
        return 0;
      }
      if (value > ZONE_FAR_SPLIT_IN_PERCENT) {
        return LAST_ZONE_INDEX;
      }
      return 1;
    }
    function zoneName(x, y) {
      const col = zoneAxis(x);
      const row = zoneAxis(y);
      if (row === 1 && col === 1) {
        return copy.text.resizeHandleCenter;
      }
      if (row === 0 && col === 0) {
        return copy.text.resizeHandleTopLeft;
      }
      if (row === 0 && col === LAST_ZONE_INDEX) {
        return copy.text.resizeHandleTopRight;
      }
      if (row === LAST_ZONE_INDEX && col === 0) {
        return copy.text.resizeHandleBottomLeft;
      }
      if (row === LAST_ZONE_INDEX && col === LAST_ZONE_INDEX) {
        return copy.text.resizeHandleBottomRight;
      }
      if (row === 0) {
        return copy.text.resizeHandleTop;
      }
      if (row === LAST_ZONE_INDEX) {
        return copy.text.resizeHandleBottom;
      }
      return col === 0 ? copy.text.resizeHandleLeft : copy.text.resizeHandleRight;
    }
    function itemRect(item) {
      const element = nodeFor(item.id);
      if (!element) {
        return null;
      }
      const rect = element.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) {
        return null;
      }
      return rect;
    }
    function overlapShare(a, b) {
      const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (width <= MINIMUM_ART_SIZE_IN_PIXELS || height <= MINIMUM_ART_SIZE_IN_PIXELS) {
        return 0;
      }
      const smaller = Math.min(a.width * a.height, b.width * b.height);
      return smaller ? (width * height) / smaller : 0;
    }
    function layoutRelation(item, earlier) {
      const box = itemRect(item);
      const stage = composerStage.getBoundingClientRect();
      if (!box || stage.width < 1) {
        return "";
      }
      let over = null;
      let beside = null;
      earlier.forEach((other, index) => {
        const otherBox = itemRect(other);
        if (!otherBox) {
          return;
        }
        const share = overlapShare(box, otherBox);
        if (share >= OVERLAP_SHARE && (!over || share > over.share)) {
          over = { index, share };
          return;
        }
        const sameRow =
          Math.abs(
            (box.top + box.bottom) / CENTER_DIVISOR -
              (otherBox.top + otherBox.bottom) / CENTER_DIVISOR,
          ) <
          stage.height * ROW_BAND_RATIO;
        const gap = Math.max(otherBox.left - box.right, box.left - otherBox.right);
        const near = gap >= OVERLAP_GAP_IN_PIXELS && gap < stage.width * NEAR_ITEM_SPAN_RATIO;
        if (!over && sameRow && near) {
          beside = { index };
        }
      });
      if (over) {
        return `${copy.text.boardTextAboveConnector + (over.index + 1)}. ${itemTitle(earlier[over.index])}`;
      }
      if (beside) {
        return `${copy.text.boardTextBesideConnector + (beside.index + 1)}. ${itemTitle(earlier[beside.index])}`;
      }
      return "";
    }
    function layoutLines() {
      if (!items.length) {
        return [copy.text.themeMessageElementsPending];
      }
      const lines = [copy.text.themeMessageLayoutOrder];
      items.forEach((item, index) => {
        const where = zoneName(item.x, item.y) + layoutRelation(item, items.slice(0, index));
        lines.push(`${index + 1}. ${itemTitle(item)}: ${where}`);
      });
      return lines;
    }
    function updateSend() {
      if (!composerSend) {
        return;
      }
      const background = composerStage.dataset.background || "rosa";
      const lines = [
        copy.text.themeBuilderWhatsAppGreeting,
        copy.text.themeMessageBackgroundPrefix + (BACKGROUND_LABELS[background] || background),
        ...layoutLines(),
        copy.text.attachBoardImageInstruction,
        copy.text.themeQuoteClosingLine,
      ];
      window.__atelieThemeText = items.length ? lines.join("\n") : "";
      if (window.__atelieOrdersReady) {
        refreshOrderLinks();
      }
    }
    function stagePointToPercent(clientX, clientY) {
      const rect = composerStage.getBoundingClientRect();
      return [
        ((clientX - rect.left) / rect.width) * POSITION_SCALE_IN_PERCENT,
        ((clientY - rect.top) / rect.height) * POSITION_SCALE_IN_PERCENT,
      ];
    }
    function isOverStage(clientX, clientY) {
      const rect = composerStage.getBoundingClientRect();
      return (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      );
    }
    let lastPointerType = "mouse";
    let suppressClickUntil = 0;
    let isTouchDragActive = false;
    document.addEventListener(
      "touchmove",
      (event) => {
        if (isTouchDragActive && event.cancelable) {
          event.preventDefault();
        }
      },
      { passive: false },
    );
    function startTouchDrag(button, startEvent) {
      const SLOP = 10;
      const FINGER_OFFSET = startEvent.pointerType === "touch" ? TOUCH_FINGER_OFFSET_IN_PIXELS : 0;
      const pointerId = startEvent.pointerId;
      const startX = startEvent.clientX;
      const startY = startEvent.clientY;
      const data = {
        label: button.dataset.label,
        text: button.dataset.text,
        type: button.dataset.type,
      };
      let ghost = null;
      let isActive = false;
      let isOver = false;
      let timer = null;
      const placeGhost = (x, y) => {
        ghost.style.left = `${x}px`;
        ghost.style.top = `${y - FINGER_OFFSET}px`;
        isOver = isOverStage(x, y - FINGER_OFFSET);
        composerStage.toggleAttribute("data-drop-target", isOver);
        ghost.toggleAttribute("data-over", isOver);
      };
      const begin = () => {
        isActive = true;
        isTouchDragActive = true;
        ghost = document.createElement("div");
        ghost.className = "composer-ghost";
        if (data.type === "text") {
          ghost.setAttribute("data-ghost-text", "");
          ghost.textContent = copy.text.writeOnBoardPrompt;
        } else {
          const sourceGraphic = button.querySelector(".sticker-graphic");
          if (sourceGraphic) {
            ghost.appendChild(sourceGraphic.cloneNode(true));
          } else {
            const graphic = document.createElement("div");
            setStickerTone(graphic, elementColor);
            mountStickerGraphic(graphic, data.type);
            ghost.appendChild(graphic);
          }
        }
        document.body.appendChild(ghost);
        document.body.setAttribute("data-composer-dragging", "");
        button.setAttribute("data-picked", "");
        try {
          button.setPointerCapture(pointerId);
        } catch {}
        navigator.vibrate?.(SELECTION_VIBRATION_IN_MILLISECONDS);
        placeGhost(startX, startY);
      };
      const cleanup = () => {
        window.clearTimeout(timer);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onCancel);
        isTouchDragActive = false;
        ghost?.remove();
        button.removeAttribute("data-picked");
        composerStage.removeAttribute("data-drop-target");
        document.body.removeAttribute("data-composer-dragging");
      };
      function onMove(ev) {
        if (ev.pointerId !== pointerId) {
          return;
        }
        if (!isActive) {
          if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > SLOP) {
            cleanup();
          }
          return;
        }
        ev.preventDefault();
        placeGhost(ev.clientX, ev.clientY);
      }
      function onUp(ev) {
        if (ev.pointerId !== pointerId) {
          return;
        }
        if (isActive) {
          suppressClickUntil = performance.now() + DRAG_CLICK_LOCK_IN_MILLISECONDS;
          if (isOver) {
            const [px, py] = stagePointToPercent(ev.clientX, ev.clientY - FINGER_OFFSET);
            addItem(data, px, py);
          }
        }
        cleanup();
      }
      function onCancel(ev) {
        if (ev.pointerId === pointerId) {
          cleanup();
        }
      }
      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onCancel);
      timer = window.setTimeout(begin, TOUCH_DRAG_HOLD_IN_MILLISECONDS);
    }
    document
      .querySelectorAll("[data-part='sticker-grid'] .sticker, [data-kind='text']")
      .forEach((button) => {
        button.addEventListener("pointerdown", (event) => {
          lastPointerType = event.pointerType || "mouse";
          if (lastPointerType === "mouse") {
            button.draggable = true;
            pendingComposerDrag = {
              label: button.dataset.label,
              type: button.dataset.type,
            };
            return;
          }
          button.draggable = false;
          startTouchDrag(button, event);
        });
        button.addEventListener("contextmenu", (event) => {
          if (lastPointerType !== "mouse") {
            event.preventDefault();
          }
        });
        button.addEventListener("dragstart", (event) => {
          if (lastPointerType !== "mouse") {
            event.preventDefault();
            return;
          }
          pendingComposerDrag = {
            label: button.dataset.label,
            type: button.dataset.type,
          };
          event.dataTransfer.setData("application/json", JSON.stringify(pendingComposerDrag));
          event.dataTransfer.effectAllowed = "copy";
          const graphic = button.querySelector(".sticker-graphic");
          if (graphic) {
            const rect = graphic.getBoundingClientRect();
            const previewWidth = rect.width || DRAG_PREVIEW_FALLBACK_IN_PIXELS;
            const previewHeight = rect.height || DRAG_PREVIEW_FALLBACK_IN_PIXELS;
            event.dataTransfer.setDragImage(
              graphic,
              previewWidth / CENTER_DIVISOR,
              previewHeight / CENTER_DIVISOR,
            );
          }
        });
        button.addEventListener("dragend", (event) => {
          const payload = pendingComposerDrag;
          const rect = composerStage.getBoundingClientRect();
          const insideStage =
            payload &&
            event.clientX >= rect.left &&
            event.clientX <= rect.right &&
            event.clientY >= rect.top &&
            event.clientY <= rect.bottom;
          if (insideStage) {
            const [px, py] = stagePointToPercent(event.clientX, event.clientY);
            addItem(payload, px, py);
          }
          pendingComposerDrag = null;
          composerStage.removeAttribute("data-drop-target");
        });
        button.addEventListener("click", () => {
          if (performance.now() < suppressClickUntil) {
            return;
          }
          addItem({
            label: button.dataset.label,
            type: button.dataset.type,
          });
        });
      });
    composerStage.addEventListener("dragenter", (event) => {
      event.preventDefault();
      composerStage.setAttribute("data-drop-target", "");
    });
    composerStage.addEventListener("dragover", (event) => {
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
    });
    composerStage.addEventListener("dragleave", (event) => {
      if (!composerStage.contains(event.relatedTarget)) {
        composerStage.removeAttribute("data-drop-target");
      }
    });
    composerStage.addEventListener("drop", (event) => {
      event.preventDefault();
      composerStage.removeAttribute("data-drop-target");
      let data = {};
      try {
        data = JSON.parse(event.dataTransfer.getData("application/json") || "{}");
      } catch {}
      if (!data.type && pendingComposerDrag) {
        data = pendingComposerDrag;
      }
      pendingComposerDrag = null;
      if (!data.type) {
        return;
      }
      const [px, py] = stagePointToPercent(event.clientX, event.clientY);
      addItem(data, px, py);
    });
    composerStage.addEventListener("pointerdown", (event) => {
      const onBoard = event.target === composerStage || event.target.closest(".stage-hint");
      if (!onBoard) {
        return;
      }
      if (event.pointerType === "mouse" && event.button !== 0) {
        return;
      }
      event.preventDefault();
      const startX = event.clientX;
      const startY = event.clientY;
      const stage = composerStage.getBoundingClientRect();
      const box = document.createElement("div");
      box.className = "stage-marquee";
      box.hidden = true;
      composerStage.appendChild(box);
      const pointerId = event.pointerId;
      let hasDragged = false;
      const move = (ev) => {
        if (ev.pointerId !== pointerId) {
          return;
        }
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!hasDragged && Math.hypot(dx, dy) < PALETTE_DRAG_SLOP_IN_PIXELS) {
          return;
        }
        hasDragged = true;
        box.hidden = false;
        box.style.left = `${Math.min(startX, ev.clientX) - stage.left}px`;
        box.style.top = `${Math.min(startY, ev.clientY) - stage.top}px`;
        box.style.width = `${Math.abs(dx)}px`;
        box.style.height = `${Math.abs(dy)}px`;
      };
      const up = (ev) => {
        if (ev.pointerId !== pointerId) {
          return;
        }
        composerStage.removeEventListener("pointermove", move);
        composerStage.removeEventListener("pointerup", up);
        composerStage.removeEventListener("pointercancel", up);
        if (!hasDragged) {
          box.remove();
          setSelection([]);
          return;
        }
        const rect = box.getBoundingClientRect();
        box.remove();
        const ids = items
          .filter((item) => {
            const node = nodeFor(item.id);
            if (!node) {
              return false;
            }
            const bounds = node.getBoundingClientRect();
            return (
              bounds.left < rect.right &&
              bounds.right > rect.left &&
              bounds.top < rect.bottom &&
              bounds.bottom > rect.top
            );
          })
          .map((item) => item.id);
        setSelection(ids);
      };
      composerStage.addEventListener("pointermove", move);
      composerStage.addEventListener("pointerup", up);
      composerStage.addEventListener("pointercancel", up);
    });
    document
      .querySelector("[data-part='composer-background-row']")
      ?.querySelectorAll(".color-dot")
      .forEach((swatch) => {
        swatch.setAttribute("aria-pressed", String(swatch.hasAttribute("data-active")));
        swatch.addEventListener("click", () => {
          document
            .querySelectorAll("[data-part='composer-background-row'] .color-dot")
            .forEach((s) => {
              s.removeAttribute("data-active");
              s.setAttribute("aria-pressed", "false");
            });
          swatch.setAttribute("data-active", "");
          swatch.setAttribute("aria-pressed", "true");
          syncCustomSwatchState(
            swatch.closest("[data-part='composer-background-row']"),
            swatch.dataset.color,
          );
          composerStage.dataset.background =
            swatch.dataset.background || nearestStageBackground(swatch.dataset.color);
          composerStage.removeAttribute("data-custom-background");
          const custom = document.querySelector(
            "[data-part='composer-background-row'] input[type=color]",
          );
          if (custom && swatch.dataset.color) {
            custom.value = swatch.dataset.color;
          }
          updateSend();
        });
      });
    document
      .querySelector("[data-part='composer-color-row']")
      ?.querySelectorAll(".color-dot")
      .forEach((swatch) => {
        swatch.addEventListener("click", () => applyElementColor(swatch.dataset.color || ""));
      });
    const composerColorInput = document.querySelector(
      "[data-part='composer-color-row'] input[type=color]",
    );
    if (composerColorInput) {
      const onComposerColorInput = (event) => {
        const value = event.target.value.toLowerCase();
        applyElementColor(value);
      };
      composerColorInput.addEventListener("input", onComposerColorInput);
      composerColorInput.addEventListener("change", onComposerColorInput);
    }
    document
      .querySelector("[data-part='composer-background-row'] input[type=color]")
      ?.addEventListener("input", (event) => {
        const value = event.target.value.toLowerCase();
        document
          .querySelectorAll("[data-part='composer-background-row'] .color-dot")
          .forEach((dot) => {
            const on = (dot.dataset.color || "").toLowerCase() === value;
            dot.toggleAttribute("data-active", on);
            dot.setAttribute("aria-pressed", String(on));
          });
        composerStage.dataset.background = nearestStageBackground(value);
        composerStage.style.setProperty("--stage-custom", value);
        composerStage.setAttribute("data-custom-background", "");
        syncCustomSwatchState(event.target.closest("[data-part='composer-background-row']"), value);
        updateSend();
      });
    function nearestStageBackground(hex) {
      const [hue, sat] = hslFromHex(hex);
      if (sat < NEUTRAL_SATURATION) {
        return "dourado";
      }
      const names = {
        azul: BLUE_HUE_IN_DEGREES,
        dourado: GOLD_HUE_IN_DEGREES,
        lilas: LILAC_HUE_IN_DEGREES,
        rosa: ROSE_HUE_IN_DEGREES,
        verde: GREEN_HUE_IN_DEGREES,
      };
      let best = "rosa";
      let bestDist = 999;
      Object.entries(names).forEach(([name, target]) => {
        const dist = Math.min(
          Math.abs(hue - target),
          FULL_CIRCLE_IN_DEGREES - Math.abs(hue - target),
        );
        if (dist < bestDist) {
          best = name;
          bestDist = dist;
        }
      });
      return best;
    }
    window.__ateliePaintComposer = (picker, hex) => {
      if (picker.hasAttribute("data-composer-color")) {
        applyElementColor(hex);
      }
      if (picker.hasAttribute("data-composer-background")) {
        composerStage.dataset.background = nearestStageBackground(hex);
        updateSend();
      }
    };
    function syncComposerActions() {
      const setTool = (id, enabled, reason) => {
        setControlDisabled(document.querySelector(`[data-part="${id}"]`), enabled, reason);
      };
      const undoReason =
        history.length === 0
          ? copy.text.emptyBoardNothingToUndoToast
          : copy.text.noPreviousUndoStepToast;
      setTool("composer-undo", history.length > 0, undoReason);
      setTool("composer-clear", items.length > 0, copy.text.emptyBoardNothingToClearToast);
      setTool("composer-download", items.length > 0, copy.text.emptyBoardNothingToDownloadToast);
    }
    const boardToast = document.querySelector("[data-part='composer-clear-toast']");
    let boardToastApi = null;
    function boardHasUndo() {
      return history.length > 0;
    }
    function showBoardToast() {
      if (!boardToast) {
        return;
      }
      if (!boardToastApi) {
        boardToastApi = wireUndoToast(boardToast, {
          closeSelector: "[data-part='composer-clear-close']",
          hasUndo: boardHasUndo,
          hideVisual: () => {
            boardToast.hidden = true;
          },
          onUndo: restoreBoard,
          showVisual: () => {
            boardToast.hidden = false;
          },
          undoSelector: "[data-part='composer-clear-undo']",
        });
      }
      boardToastApi.show();
    }
    function restoreBoard() {
      const previous = history.pop();
      if (!previous) {
        return;
      }
      items = JSON.parse(previous);
      selectedIds.clear();
      selectedId = null;
      renderAll();
    }
    document.querySelector("[data-part='composer-undo']")?.addEventListener("click", (event) => {
      const button = event.currentTarget;
      if (!(button instanceof HTMLButtonElement) || button.disabled) {
        return;
      }
      restoreBoard();
    });
    document.querySelector("[data-part='composer-clear']")?.addEventListener("click", () => {
      if (!items.length) {
        return;
      }
      snapshot();
      items = [];
      selectedId = null;
      spawnIndex = 0;
      renderAll();
      showBoardToast();
    });
    const STAGE_BACKGROUNDS = {
      dark: {
        azul: ["var(--color-sky-270)", "var(--color-sky-310)", "var(--color-sky-320)"],
        dourado: ["var(--color-gold-350)", "var(--color-gold-400)", "var(--color-gold-410)"],
        lilas: ["var(--color-lilac-550)", "var(--color-lilac-650)", "var(--color-lilac-700)"],
        rosa: ["var(--color-neutral-250)", "var(--color-neutral-350)", "var(--color-rose-590)"],
        verde: ["var(--color-mint-240)", "var(--color-mint-260)", "var(--color-mint-270)"],
      },
      light: {
        azul: ["var(--color-sky-100)", "var(--color-sky-150)", "var(--color-sky-190)"],
        dourado: ["var(--color-gold-140)", "var(--color-gold-210)", "var(--color-gold-240)"],
        lilas: ["var(--color-lilac-100)", "var(--color-lilac-250)", "var(--color-lilac-300)"],
        rosa: ["var(--color-rose-100)", "var(--color-rose-180)", "var(--color-rose-350)"],
        verde: ["var(--color-mint-100)", "var(--color-mint-130)", "var(--color-mint-140)"],
      },
    };
    function paintStageBackground(ctx, width, height) {
      const theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
      const stops =
        STAGE_BACKGROUNDS[theme][composerStage.dataset.background || "rosa"] ||
        STAGE_BACKGROUNDS[theme].rosa;
      const cx = width * WASH_CENTER_X_RATIO;
      const cy = height * WASH_CENTER_Y_RATIO;
      const radius = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy));
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      gradient.addColorStop(0, resolveCanvasColor(stops[0]));
      gradient.addColorStop(WASH_COLOR_STOP, resolveCanvasColor(stops[1]));
      gradient.addColorStop(1, resolveCanvasColor(stops[2]));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }
    function roundPill(ctx, x, y, width, height) {
      const radius = height / CENTER_DIVISOR;
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.arcTo(x + width, y, x + width, y + height, radius);
      ctx.arcTo(x + width, y + height, x, y + height, radius);
      ctx.arcTo(x, y + height, x, y, radius);
      ctx.arcTo(x, y, x + width, y, radius);
      ctx.closePath();
    }
    const rasterReady = new Map();
    const rasterPending = new Map();
    function drawStageItem(ctx, item) {
      const element = nodeFor(item.id);
      if (!element) {
        return;
      }
      const stage = composerStage.getBoundingClientRect();
      const scale = item.scale || 1;
      ctx.save();
      ctx.translate(
        (item.x / POSITION_SCALE_IN_PERCENT) * stage.width,
        (item.y / POSITION_SCALE_IN_PERCENT) * stage.height,
      );
      ctx.scale(scale, scale);
      ctx.shadowColor = copy.text.themeCanvasShadowRgba;
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 10;
      if (item.type === "text") {
        const span = element.querySelector(".item-text");
        const box = span.getBoundingClientRect();
        const style = getComputedStyle(span);
        const width = box.width / scale;
        const height = box.height / scale;
        roundPill(ctx, -width / CENTER_DIVISOR, -height / CENTER_DIVISOR, width, height);
        ctx.fillStyle = style.backgroundColor;
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.lineWidth = parseFloat(style.borderTopWidth) || FALLBACK_LINE_WIDTH_IN_PIXELS;
        ctx.strokeStyle = style.borderTopColor;
        ctx.stroke();
        ctx.fillStyle = style.color;
        ctx.font = style.font;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(item.text, 0, 0);
      } else {
        const graphic = element.querySelector(".sticker-graphic");
        if (!graphic) {
          return ctx.restore();
        }
        const box = graphic.getBoundingClientRect();
        const width = box.width / scale;
        const height = box.height / scale;
        const drawable = rasterReady.get(stickerRasterKey(item.type, item.color));
        if (width > 1 && height > 1 && drawable) {
          ctx.drawImage(drawable, -width / CENTER_DIVISOR, -height / CENTER_DIVISOR, width, height);
        }
      }
      ctx.restore();
    }
    function primeRaster(type, tone) {
      if (!type) {
        return Promise.resolve(null);
      }
      const key = stickerRasterKey(type, tone);
      if (rasterReady.has(key)) {
        return Promise.resolve(rasterReady.get(key));
      }
      if (!rasterPending.has(key)) {
        rasterPending.set(
          key,
          (async () => {
            let svg = await loadStickerSvg(type);
            svg = resolveStickerSvg(svg, tone);
            if (!/\swidth\s*=/.test(svg)) {
              svg = svg.replace("<svg", '<svg width="160" height="160"');
            }
            const url = URL.createObjectURL(
              new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
            );
            try {
              const stickerImage = new Image();
              stickerImage.src = url;
              await stickerImage.decode();
              const raster = document.createElement("canvas");
              raster.width = stickerImage.naturalWidth || STICKER_RASTER_FALLBACK_IN_PIXELS;
              raster.height = stickerImage.naturalHeight || STICKER_RASTER_FALLBACK_IN_PIXELS;
              raster.getContext("2d").drawImage(stickerImage, 0, 0, raster.width, raster.height);
              rasterReady.set(key, raster);
              return raster;
            } finally {
              URL.revokeObjectURL(url);
            }
          })().catch((error) => {
            rasterPending.delete(key);
            throw error;
          }),
        );
      }
      return rasterPending.get(key);
    }
    function primeStageRasters() {
      items.forEach((item) => {
        if (item.type !== "text") {
          primeRaster(item.type, item.color).catch(() => {});
        }
      });
    }
    function stageCanvas() {
      const width = composerStage.offsetWidth || composerStage.getBoundingClientRect().width;
      const height = composerStage.offsetHeight || composerStage.getBoundingClientRect().height;
      if (width < MINIMUM_RASTER_SIZE_IN_PIXELS || height < MINIMUM_RASTER_SIZE_IN_PIXELS) {
        return null;
      }
      const pixelRatio = 2;
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      const ctx = canvas.getContext("2d");
      ctx.scale(pixelRatio, pixelRatio);
      paintStageBackground(ctx, width, height);
      items.forEach((item) => {
        try {
          drawStageItem(ctx, item);
        } catch {}
      });
      return canvas;
    }
    function saveCanvasFile(canvas) {
      canvas.toBlob((blob) => {
        if (!blob) {
          setDownloadStatus(copy.text.imageGenerationFailedToast);
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.download = copy.text.themeBoardDownloadFilename;
        link.href = url;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(
          () => URL.revokeObjectURL(url),
          DOWNLOAD_URL_REVOKE_DELAY_IN_MILLISECONDS,
        );
      }, "image/png");
    }
    function setDownloadStatus(text) {
      const status = document.querySelector("[data-part='composer-download-status']");
      if (status) {
        status.textContent = text;
      }
    }
    async function downloadStageImage() {
      const button = document.querySelector("[data-part='composer-download']");
      if (!(button instanceof HTMLButtonElement) || button.disabled) {
        return;
      }
      const needed = items.filter((item) => item.type !== "text");
      const ready = needed.every((item) =>
        rasterReady.has(stickerRasterKey(item.type, item.color)),
      );
      if (ready) {
        const canvas = stageCanvas();
        if (!canvas) {
          setDownloadStatus(copy.text.imageGenerationFailedToast);
          return;
        }
        saveCanvasFile(canvas);
        setDownloadStatus(copy.text.imageDownloadedToast);
        return;
      }
      setControlDisabled(button, false, copy.text.imageStillGeneratingToast);
      setDownloadStatus(copy.text.downloadingImageToast);
      let handle = null;
      if (typeof window.showSaveFilePicker === "function") {
        try {
          handle = await window.showSaveFilePicker({
            suggestedName: copy.text.themeBoardDownloadFilename,
            types: [
              {
                accept: { "image/png": [".png"] },
                description: copy.text.pngImageMimeLabel,
              },
            ],
          });
        } catch (error) {
          if (error && error.name === "AbortError") {
            syncComposerActions();
            setDownloadStatus("");
            return;
          }
          handle = null;
        }
      }
      try {
        await Promise.all(
          needed.map((item) => primeRaster(item.type, item.color).catch(() => null)),
        );
        const canvas = stageCanvas();
        if (!canvas) {
          throw new Error("stage");
        }
        if (handle) {
          const blob = await new Promise((resolve) => {
            canvas.toBlob(resolve, "image/png");
          });
          if (!blob) {
            throw new Error("png");
          }
          const stream = await handle.createWritable();
          await stream.write(blob);
          await stream.close();
        } else {
          saveCanvasFile(canvas);
        }
        setDownloadStatus(copy.text.imageDownloadedToast);
      } catch {
        setDownloadStatus(copy.text.imageGenerationFailedToast);
      } finally {
        syncComposerActions();
      }
    }
    stickerGrid?.querySelectorAll(".sticker").forEach((button) => {
      const graphic = button.querySelector(".sticker-graphic");
      if (graphic && button.dataset.type) {
        paintPaletteStickerGraphic(graphic, button.dataset.type, elementColor);
        primeRaster(button.dataset.type, elementColor).catch(() => {});
      }
    });
    document
      .querySelector("[data-part='composer-download']")
      ?.addEventListener("click", downloadStageImage);
    syncColorControls();
    updateSend();
    syncComposerActions();
  }
  function resolveCanvasColor(value) {
    const match = /^var\((--[a-z0-9-]+)\)$/u.exec(value.trim());
    if (!match) {
      return value;
    }
    const resolved = getComputedStyle(document.documentElement).getPropertyValue(match[1]).trim();
    return resolved.length > 0 ? resolved : value;
  }
  function normalizeColorToHex(resolved) {
    const context = document.createElement("canvas").getContext("2d");
    if (context == null || resolved.length === 0) {
      return "";
    }
    const sentinel = resolveCanvasColor("var(--color-mint-100)");
    context.fillStyle = sentinel;
    context.fillStyle = resolved;
    const normalized = String(context.fillStyle);
    if (normalized === sentinel && resolved.toLowerCase() !== sentinel.toLowerCase()) {
      return "";
    }
    return normalized.startsWith("rgb") ? "" : normalized.toUpperCase();
  }
  function colorToHex(value) {
    const resolved = resolveCanvasColor(String(value || "")).trim();
    const hex = normalizeColorToHex(resolved);
    if (hex.length > 0) {
      return hex;
    }
    return normalizeColorToHex(resolveCanvasColor("var(--color-rose-460)"));
  }
  const faqItems = [...document.querySelectorAll(".faq-item")];
  const closeFaq = new Map();
  faqItems.forEach((details) => {
    const summary = details.querySelector("summary");
    const content = details.querySelector(copy.text.cssSummarySelector);
    if (!summary || !content) {
      return;
    }
    let expanded = details.open;
    let running = null;
    const closedHeight = () => {
      const cs = getComputedStyle(details);
      return (
        summary.offsetHeight +
        parseFloat(cs.paddingTop) +
        parseFloat(cs.paddingBottom) +
        parseFloat(cs.borderTopWidth) +
        parseFloat(cs.borderBottomWidth)
      );
    };
    const finish = () => {
      running = null;
      details.style.overflow = "";
      details.removeAttribute("data-closing");
      if (!expanded) {
        details.open = false;
        content.getAnimations().forEach((a) => a.cancel());
      }
    };
    const play = (opening) => {
      expanded = opening;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const startHeight = details.offsetHeight;
      running?.cancel();
      content.getAnimations().forEach((a) => a.cancel());
      if (expanded) {
        details.open = true;
        details.removeAttribute("data-closing");
      } else {
        details.setAttribute("data-closing", "");
      }
      if (reduce) {
        finish();
        return;
      }
      const endHeight = expanded ? details.offsetHeight : closedHeight();
      details.style.overflow = "hidden";
      running = details.animate(
        { height: [`${startHeight}px`, `${endHeight}px`] },
        {
          duration: expanded
            ? PANEL_OPEN_DURATION_IN_MILLISECONDS
            : PANEL_CLOSE_DURATION_IN_MILLISECONDS,
          easing: copy.text.easeOutSoftBezier,
        },
      );
      content.animate(
        expanded
          ? {
              opacity: [0, 1],
              transform: ["translateY(-6px)", "translateY(0)"],
            }
          : {
              opacity: [1, 0],
              transform: ["translateY(0)", "translateY(-4px)"],
            },
        expanded
          ? {
              delay: PANEL_CLOSE_DELAY_IN_MILLISECONDS,
              duration: PANEL_CLOSE_DURATION_IN_MILLISECONDS,
              easing: "ease-out",
              fill: "backwards",
            }
          : {
              duration: PANEL_EXIT_DURATION_IN_MILLISECONDS,
              easing: "ease-in",
              fill: "forwards",
            },
      );
      running.onfinish = finish;
    };
    closeFaq.set(details, () => {
      if (!expanded) {
        return;
      }
      play(false);
    });
    summary.addEventListener("click", (event) => {
      event.preventDefault();
      const opening = !expanded;
      if (opening) {
        for (const [other, closeOther] of closeFaq) {
          if (other !== details) {
            closeOther();
          }
        }
      }
      play(opening);
    });
  });
  const partyDateInput = document.querySelector("[data-part='party-date']");
  const partyDateHint = document.querySelector("[data-part='party-date-hint']");
  function maskPartyDate(raw) {
    let digits = raw.replace(/\D/g, "").slice(0, PARTY_DATE_DIGIT_COUNT);
    if (digits.length && digits[0] > "3") {
      digits = `0${digits}`;
    }
    let day = digits.slice(0, DATE_PART_DIGIT_COUNT);
    let rest = digits.slice(DATE_PART_DIGIT_COUNT);
    if (day.length === DATE_PART_DIGIT_COUNT) {
      const dayNumber = Number(day);
      if (dayNumber < 1) {
        day = "01";
      } else if (dayNumber > MAXIMUM_DAY) {
        day = "31";
      }
    }
    if (rest.length && rest[0] > "1") {
      rest = `0${rest}`;
    }
    let month = rest.slice(0, DATE_PART_DIGIT_COUNT);
    const year = rest.slice(DATE_PART_DIGIT_COUNT, YEAR_SLICE_END);
    if (month.length === DATE_PART_DIGIT_COUNT) {
      const monthNumber = Number(month);
      if (monthNumber < 1) {
        month = "01";
      } else if (monthNumber > MAXIMUM_MONTH) {
        month = "12";
      }
    }
    let text = day;
    if (month.length || digits.length > DATE_PART_DIGIT_COUNT) {
      text += `/${month}`;
    }
    if (year.length || rest.length > DATE_PART_DIGIT_COUNT) {
      text += `/${year}`;
    }
    return text.slice(0, PARTY_DATE_TEXT_LIMIT);
  }
  function partyDateMessage(value) {
    if (!value) {
      return "";
    }
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
    if (!match) {
      return copy.text.eventDateFormatHint;
    }
    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);
    if (month < 1 || month > MAXIMUM_MONTH || day < 1) {
      return copy.text.eventDateDayMonthHint;
    }
    const maxDay = new Date(year, month, 0).getDate();
    if (day > maxDay) {
      return copy.text.eventDateDayMonthHint;
    }
    return "";
  }
  function syncPartyDate(showMessage) {
    if (!partyDateInput) {
      return "";
    }
    const message = partyDateMessage(partyDateInput.value.trim());
    partyDateInput.setCustomValidity(message);
    if (partyDateHint) {
      partyDateHint.textContent = showMessage ? message : "";
    }
    return message;
  }
  partyDateInput?.addEventListener("input", () => {
    partyDateInput.value = maskPartyDate(partyDateInput.value);
    syncPartyDate(false);
  });
  partyDateInput?.addEventListener("blur", () => {
    syncPartyDate(true);
  });
  const cepInput = document.querySelector("[data-part='cep']");
  const addressFields = {
    bairro: document.querySelector("[data-part='bairro']"),
    cidade: document.querySelector("[data-part='cidade']"),
    estado: document.querySelector("[data-part='estado']"),
    logradouro: document.querySelector("[data-part='logradouro']"),
  };
  let cepLookupToken = 0;
  function maskCep(raw) {
    const digits = raw.replace(/\D/g, "").slice(0, POSTAL_CODE_DIGIT_COUNT);
    if (digits.length <= POSTAL_CODE_PREFIX_LENGTH) {
      return digits;
    }
    return `${digits.slice(0, POSTAL_CODE_PREFIX_LENGTH)}-${digits.slice(POSTAL_CODE_PREFIX_LENGTH)}`;
  }
  function addressFromPayload(data, source) {
    if (!data || typeof data !== "object") {
      return null;
    }
    switch (source) {
      case "viacep": {
        if (data.erro) {
          return null;
        }
        return {
          bairro: data.bairro || "",
          cidade: data.localidade || "",
          estado: data.uf || "",
          logradouro: data.logradouro || "",
        };
      }
      case "brasilapi": {
        if (!(data.city || data.state)) {
          return null;
        }
        return {
          bairro: data.neighborhood || "",
          cidade: data.city || "",
          estado: data.state || "",
          logradouro: data.street || "",
        };
      }
      case "opencep": {
        if (data.error || !(data.localidade || data.uf)) {
          return null;
        }
        return {
          bairro: data.bairro || "",
          cidade: data.localidade || "",
          estado: data.uf || "",
          logradouro: data.logradouro || "",
        };
      }
    }
    if (!(data.cidade || data.estado)) {
      return null;
    }
    return {
      bairro: data.bairro || "",
      cidade: data.cidade || "",
      estado: data.estado || "",
      logradouro: data.logradouro || "",
    };
  }
  function fillAddress(address) {
    Object.entries(addressFields).forEach(([key, input]) => {
      if (!input) {
        return;
      }
      const value = (address[key] || "").trim();
      input.value = key === "estado" ? value.toUpperCase().slice(0, STATE_CODE_LENGTH) : value;
    });
  }
  async function readAddress(url, source) {
    const response = await fetch(url);
    if (!response.ok) {
      return null;
    }
    return addressFromPayload(await response.json(), source);
  }
  async function lookupCep(digits) {
    const token = ++cepLookupToken;
    const sources = [
      ["viacep", `https://viacep.com.br/ws/${digits}/json/`],
      ["brasilapi", `https://brasilapi.com.br/api/cep/v1/${digits}`],
      ["opencep", `https://opencep.com/v1/${digits}`],
      ["postmon", `https://api.postmon.com.br/v1/cep/${digits}`],
    ];
    for (const [source, url] of sources) {
      if (token !== cepLookupToken) {
        return;
      }
      try {
        const address = await readAddress(url, source);
        if (token !== cepLookupToken) {
          return;
        }
        if (address && (address.cidade || address.estado || address.logradouro)) {
          fillAddress(address);
          return;
        }
      } catch {}
    }
  }
  cepInput?.addEventListener("input", () => {
    cepInput.value = maskCep(cepInput.value);
    const digits = cepInput.value.replace(/\D/g, "");
    if (digits.length === POSTAL_CODE_DIGIT_COUNT) {
      lookupCep(digits);
    }
  });
  document.querySelector("[data-part='estado']")?.addEventListener("input", (event) => {
    const input = event.currentTarget;
    input.value = input.value
      .replace(/[^a-zA-Z]/g, "")
      .toUpperCase()
      .slice(0, STATE_CODE_LENGTH);
  });
  const customSelect = document.querySelector(".custom-select");
  const customSelectButton = document.querySelector("[data-part='categoria']");
  const customSelectList = document.querySelector("[data-part='categoria-list']");
  const customSelectInput = customSelect?.querySelector('input[name="categoria"]');
  function closeCustomSelect() {
    if (!customSelect || !customSelectButton || !customSelectList) {
      return;
    }
    customSelect.removeAttribute("data-open");
    customSelectButton.setAttribute("aria-expanded", "false");
    customSelectList.hidden = true;
  }
  function openCustomSelect() {
    if (!customSelect || !customSelectButton || !customSelectList) {
      return;
    }
    customSelect.setAttribute("data-open", "");
    customSelectButton.setAttribute("aria-expanded", "true");
    customSelectList.hidden = false;
    const current = customSelectList.querySelector('[aria-selected="true"]');
    current?.focus();
  }
  function chooseCustomOption(option) {
    if (!option || !customSelectButton || !customSelectInput || !customSelectList) {
      return;
    }
    customSelectList.querySelectorAll('[role="option"]').forEach((item) => {
      item.setAttribute("aria-selected", String(item === option));
    });
    customSelectButton.textContent = option.textContent;
    customSelectInput.value = option.dataset.value || option.textContent;
    closeCustomSelect();
    customSelectButton.focus();
  }
  customSelectButton?.addEventListener("click", () => {
    if (customSelectButton.getAttribute("aria-expanded") === "true") {
      closeCustomSelect();
    } else {
      openCustomSelect();
    }
  });
  customSelectList?.addEventListener("click", (event) => {
    const option = event.target.closest('[role="option"]');
    if (option) {
      chooseCustomOption(option);
    }
  });
  customSelectButton?.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openCustomSelect();
    }
  });
  customSelectList?.addEventListener("keydown", (event) => {
    const options = [...customSelectList.querySelectorAll('[role="option"]')];
    const index = options.indexOf(document.activeElement);
    switch (event.key) {
      case "Escape": {
        event.preventDefault();
        closeCustomSelect();
        break;
      }
      case "ArrowDown": {
        event.preventDefault();
        options[Math.min(options.length - 1, index + 1)]?.focus();
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        options[Math.max(0, index - 1)]?.focus();
        break;
      }
      case "Enter": {
        event.preventDefault();
        chooseCustomOption(document.activeElement);
        break;
      }
      case " ": {
        event.preventDefault();
        chooseCustomOption(document.activeElement);
        break;
      }
    }
  });
  document.addEventListener("click", (event) => {
    if (!customSelect?.contains(event.target)) {
      closeCustomSelect();
    }
  });
  const orderForm = document.querySelector("[data-part='custom-order-form']");
  orderForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (syncPartyDate(true)) {
      partyDateInput?.reportValidity();
      partyDateInput?.focus();
      return;
    }
    const formData = new FormData(orderForm);
    const value = (name) => (formData.get(name) || "").toString().trim();
    const line = (label, text) => `• *${label}:* ${text || copy.text.notProvidedLabel}`;
    const lines = [
      copy.text.siteOrderWhatsAppGreeting,
      line(copy.text.nameLabel, value("nome")),
      line(copy.text.productFieldLabel, value("categoria")),
      line(copy.text.genderLabel, value("genero")),
      line(copy.text.primaryColorLabel, value("cor")),
      line(copy.text.childNameFieldLabel, value("crianca")),
      line(copy.text.ageLabel, value("idade")),
      line(copy.text.themeLabel, value("tema")),
      line(copy.text.pieceQuantityLabel, value("quantidade")),
      line(copy.text.partyDateFieldLabel, value("person-date")),
      line(copy.text.observationsLabel, value("observacoes")),
      line(copy.text.zipCodeLabel, value("cep")),
      line(copy.text.streetAddressFieldLabel, value("logradouro")),
      line(copy.text.addressNumberFieldLabel, value("numero")),
      line(copy.text.addressComplementFieldLabel, value("complemento")),
      line(copy.text.addressReferenceFieldLabel, value("referencia")),
      line(copy.text.neighborhoodFieldLabel, value("bairro")),
      line(copy.text.cityFieldLabel, value("cidade")),
      line(copy.text.stateFieldLabel, value("estado")),
    ];
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener");
  });
  const yearElement = document.querySelector("[data-part='year']");
  if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  }
  const cartToggle = document.querySelector("[data-part='cart-toggle']");
  const cartPanel = document.querySelector("[data-part='cart-panel']");
  if (cartPanel && cartPanel.parentElement !== document.documentElement) {
    document.documentElement.appendChild(cartPanel);
  }
  const cartList = document.querySelector("[data-part='cart-list']");
  const cartEmpty = document.querySelector("[data-part='cart-empty']");
  document.querySelectorAll(".cart-empty-art").forEach((art) => {
    if (art.childElementCount) {
      return;
    }
    art.innerHTML = `<svg viewBox="0 0 168 140" aria-hidden="true">
    <ellipse cx="84" cy="128" rx="46" ry="8" fill="var(--personalization-art-pink-mid)" opacity="0.45"/>
    <path class="gift-spark" d="M28 34 l3 7 7 2-7 3-2 7-3-7-7-2 7-3z" fill="var(--personalization-accent-princess)"/>
    <path class="gift-spark" d="M136 28 l2.4 5.2 5.4 1.4-5.4 2-1.6 5.4-2-5.2-5.4-1.6 5.2-2z" fill="var(--personalization-accent-butterfly)"/>
    <rect x="30" y="62" width="108" height="58" rx="14" fill="var(--color-rose-460)"/>
    <rect x="30" y="96" width="108" height="24" rx="12" fill="var(--personalization-art-pink-deep)"/>
    <rect x="22" y="50" width="124" height="20" rx="8" fill="var(--personalization-accent-butterfly)"/>
    <path d="M84 50 v70" stroke="var(--personalization-art-gold-pale)" stroke-width="8" stroke-linecap="round"/>
    <g class="gift-bow">
      <path d="M84 54 c-14-24-40-10-28 6 8 10 28 6 28-6z" fill="var(--personalization-accent-princess)"/>
      <path d="M84 54 c14-24 40-10 28 6-8 10-28 6-28-6z" fill="var(--personalization-art-gold-soft)"/>
      <circle cx="84" cy="55" r="6" fill="var(--personalization-art-gold-pale)"/>
    </g>
  </svg>`;
  });
  const cartCount = document.querySelector("[data-part='cart-count']");
  const cartSend = document.querySelector("[data-part='cart-send']");
  const cartClear = document.querySelector("[data-part='cart-clear']");
  const cartClose = document.querySelector("[data-part='cart-close']");
  const CART_KEY = "atelie-cart";
  function packOf(item) {
    const packs = [
      SMALL_PACK_QUANTITY,
      MEDIUM_PACK_QUANTITY,
      LARGE_PACK_QUANTITY,
      BULK_PACK_QUANTITY,
    ];
    const value = Number(item?.units);
    return packs.includes(value) ? value : SMALL_PACK_QUANTITY;
  }
  let cart = [];
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    if (Array.isArray(saved)) {
      cart = saved
        .filter((item) => item && item.name && item.quantity > 0)
        .map((item) => ({
          color: typeof item.color === "string" ? item.color : "",
          eventDate: typeof item.eventDate === "string" ? item.eventDate : "",
          gender: typeof item.gender === "string" ? item.gender : "",
          image: typeof item.image === "string" ? item.image : "",
          imageAlt: typeof item.imageAlt === "string" ? item.imageAlt : "",
          name: String(item.name),
          notes: typeof item.notes === "string" ? item.notes : "",
          personAge: typeof item.personAge === "string" ? item.personAge : "",
          personName: typeof item.personName === "string" ? item.personName : "",
          personTheme: typeof item.personTheme === "string" ? item.personTheme : "",
          price: item.price && item.price !== copy.text.madeToOrder ? String(item.price) : "",
          quantity: Math.min(MAXIMUM_ITEM_QUANTITY, Math.max(1, Number(item.quantity) || 1)),
          units: typeof item.units === "string" ? item.units : "",
        }));
    }
  } catch {
    cart = [];
  }
  isCartReady = true;
  const COUPON_KEY = "atelie-coupon";
  function readSavedCoupon() {
    try {
      return sessionStorage.getItem(COUPON_KEY) || "";
    } catch {
      return "";
    }
  }
  let appliedCoupon = "";
  function writeSavedCoupon() {
    try {
      if (appliedCoupon) {
        sessionStorage.setItem(COUPON_KEY, appliedCoupon);
      } else {
        sessionStorage.removeItem(COUPON_KEY);
      }
    } catch {}
  }
  const navigationEntry = performance.getEntriesByType("navigation")[0];
  if (navigationEntry?.type === "reload") {
    try {
      sessionStorage.removeItem(COUPON_KEY);
      sessionStorage.removeItem("atelie-cep");
    } catch {}
  }
  const couponCodeValue = couponCode();
  {
    const savedCouponOnLoad = readSavedCoupon();
    appliedCoupon = savedCouponOnLoad === couponCodeValue ? savedCouponOnLoad : "";
  }
  function prefersReduce() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function showTipElement(element) {
    if (!element) {
      return;
    }
    window.clearTimeout(element._tipTimer);
    const token = (element._tipToken || 0) + 1;
    element._tipToken = token;
    element.hidden = false;
    if (prefersReduce()) {
      element.setAttribute("data-in", "");
      return;
    }
    element.removeAttribute("data-in");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (element._tipToken !== token) {
          return;
        }
        element.setAttribute("data-in", "");
      });
    });
  }
  function hideTipElement(element) {
    if (!element || element.hidden) {
      return;
    }
    window.clearTimeout(element._tipTimer);
    element._tipToken = (element._tipToken || 0) + 1;
    element.removeAttribute("data-in");
    if (prefersReduce()) {
      element.hidden = true;
      return;
    }
    element._tipTimer = window.setTimeout(() => {
      if (!element.hasAttribute("data-in")) {
        element.hidden = true;
      }
    }, TIP_HIDE_DELAY_IN_MILLISECONDS);
  }
  function bump(element) {
    if (!element || prefersReduce()) {
      return;
    }
    element.removeAttribute("data-bump");
    void element.offsetWidth;
    element.setAttribute("data-bump", "");
  }
  let lastCartTotal = null;
  let cartCloseToken = 0;
  function saveCart(flags) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    renderCart(flags);
  }
  function cartTotal() {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }
  let _freightNote = "";
  let freightTimer = 0;
  function formatEventDate(value) {
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(value || "")) {
      return value;
    }
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
    return match ? `${match[3]}/${match[2]}/${match[1]}` : value || "";
  }
  function parseReais(text) {
    const raw = String(text || "")
      .replace(/[^\d,.-]/g, "")
      .replace(/\./g, "")
      .replace(",", ".");
    const value = Number(raw);
    return Number.isFinite(value) ? value : 0;
  }
  function formatReais(value) {
    const cents = Math.round(value * CENTS_PER_REAL);
    const whole = Math.floor(Math.abs(cents) / CENTS_PER_REAL);
    const frac = Math.abs(cents) % CENTS_PER_REAL;
    if (frac === 0) {
      return copy.text.currencyPrefix + whole;
    }
    return `${copy.text.currencyPrefix + whole},${String(frac).padStart(CENT_DIGIT_COUNT, "0")}`;
  }
  const KIT_PAGES = {
    Caixinhas: "/produtos/caixinhas.html",
    Tubete: "/produtos/tubete.html",
    [copy.text.luxuryPartyKitTitle]: "/produtos/kit-festa-luxo-meninas.html",
    [copy.text.partyBagsKitTitle]: "/produtos/kit-sacolinhas-meninas.html",
    [copy.text.adventurePartyKitTitle]: "/produtos/kit-festa-aventura-meninos.html",
    [copy.text.cakeTableComboTitle]: "/produtos/combo-mesa-meninos.html",
    [copy.text.baptismKeepsakesTitle]: "/produtos/kit-lembrancinhas-batizado.html",
    [copy.text.godparentInvitationBoxTitle]: "/produtos/caixa-padrinhos-batizado.html",
    [copy.text.genderRevealBearsKitTitle]: "/produtos/kit-cha-revelacao.html",
    [copy.text.easyAssemblyKitTitle]: "/produtos/kit-montagem-facil.html",
    [copy.text.superPartyKitTitle]: "/produtos/super-kit-festa.html",
    [copy.text.movieNightKitTitle]: "/produtos/kit-cineminha.html",
    [copy.text.ziplockBagTitle]: "/produtos/saquinho-ziplock.html",
    [copy.text.magicSlateTitle]: "/produtos/lousa-magica.html",
    [copy.text.bucketFunKitTitle]: "/produtos/kit-diversao-balde.html",
    [copy.text.instagramFiltersTitle]: "/produtos/filtros-instagram.html",
    [copy.text.piggyBankHeading]: "/produtos/cofrinho.html",
    [copy.text.coloringKitHeading]: "/produtos/kit-de-colorir.html",
  };
  function productIdFromCartItem(item) {
    const href = item.page || KIT_PAGES[item.name] || "";
    const slugMatch = href.match(/\/produtos\/([^./]+)/u);
    if (!slugMatch) {
      return null;
    }
    return productIdForRouteSlug(slugMatch[1]);
  }
  function resolvedUnitForCartItem(item, at = new Date()) {
    if (!item.price || item.price === copy.text.madeToOrder) {
      return null;
    }
    const productId = productIdFromCartItem(item);
    if (!productId) {
      const parsed = parseReais(item.price);
      return { base: parsed, final: parsed, rule: null };
    }
    const baseFromCatalog = piecePriceByProductId[productId];
    const base = baseFromCatalog ?? parseReais(item.price);
    const resolved = resolveProductPrice(
      {
        basePriceInReais: base,
        categoryId: catalogCategoryByProductId[productId],
        productId,
      },
      promotionRules,
      at,
    );
    return {
      base: resolved.basePriceInReais,
      final: resolved.finalPriceInReais,
      rule: resolved.appliedRule,
    };
  }
  function lineReais(item) {
    if (!item.price || item.price === copy.text.madeToOrder) {
      return 0;
    }
    const priced = resolvedUnitForCartItem(item);
    const unit = priced ? priced.final : parseReais(item.price);
    const pieces = packOf(item);
    return unit * pieces * (item.quantity || 1);
  }
  function baseLineReais(item) {
    if (!item.price || item.price === copy.text.madeToOrder) {
      return 0;
    }
    const priced = resolvedUnitForCartItem(item);
    const unit = priced ? priced.base : parseReais(item.price);
    const pieces = packOf(item);
    return unit * pieces * (item.quantity || 1);
  }
  function pieceWord(pieces) {
    return pieces === 1 ? copy.text.pieceSingularSuffix : copy.text.piecePluralSuffix;
  }
  function selectedCatalogPieces(form) {
    const value = Number(form?.querySelector("[name=person-units]:checked")?.value);
    const packs = [
      SMALL_PACK_QUANTITY,
      MEDIUM_PACK_QUANTITY,
      LARGE_PACK_QUANTITY,
      BULK_PACK_QUANTITY,
    ];
    return packs.includes(value) ? value : SMALL_PACK_QUANTITY;
  }
  function piecePriceFromOffer(offer) {
    return parsePiecePriceAttribute(offer?.getAttribute("data-piece-price"));
  }
  function basePiecePriceFromOffer(offer) {
    const base = parsePiecePriceAttribute(offer?.getAttribute("data-base-piece-price"));
    return base ?? piecePriceFromOffer(offer);
  }
  function syncProductPiecePrices() {
    document.querySelectorAll(".price-offer[data-piece-price]").forEach((offer) => {
      const piecePrice = piecePriceFromOffer(offer);
      const basePiecePrice = basePiecePriceFromOffer(offer);
      if (!piecePrice) {
        return;
      }
      const slot = offer.closest(".product-price-slot, .product-footer");
      const form = slot?.closest("form") || offer.closest(".product-card")?.querySelector("form");
      const variant = offer.getAttribute("data-price-variant");
      const pieces = variant === "catalog" ? SMALL_PACK_QUANTITY : selectedCatalogPieces(form);
      const promoLine = offer.querySelector(".price-promo-line");
      const unitLine = offer.querySelector(".price-unit-line");
      const promoActive = Boolean(promoLine && basePiecePrice && basePiecePrice !== piecePrice);
      if (promoLine) {
        promoLine.hidden = !promoActive;
        const wasElement = promoLine.querySelector(".price-was");
        const valueElement = promoLine.querySelector(".price-value");
        if (wasElement) {
          wasElement.textContent = formatReais(basePiecePrice);
        }
        if (valueElement) {
          valueElement.textContent = formatReais(piecePrice);
        }
      }
      if (unitLine) {
        unitLine.hidden = promoActive;
        if (!promoActive) {
          const unitText = offer.querySelector(".price-unit-line");
          if (unitText) {
            unitText.textContent = formatReais(piecePrice) + copy.text.perPieceAriaSuffix;
          }
        }
      }
      const totalElement = offer.querySelector(".price-total-line");
      if (!totalElement) {
        return;
      }
      const total = formatReais(piecePrice * pieces);
      if (variant === "catalog") {
        totalElement.textContent = `${copy.text.totalForQuantityLabelPrefix}${pieces}${copy.text.piecePluralSuffix}: ${total}`;
        return;
      }
      totalElement.textContent =
        copy.text.totalPricePrefix +
        total +
        copy.text.totalForQuantityPrefix +
        pieces +
        pieceWord(pieces);
    });
  }
  function mixBreakdownLine(item) {
    const definition = kitMixByProductName[item.name];
    if (!definition) {
      return null;
    }
    const pieces = packOf(item);
    const division =
      "kind" in definition && definition.kind === "easy-assembly"
        ? easyAssemblyDivision(pieces)
        : formatMixDivision(pieces, definition, copy.text.listJoinerComma, copy.text.listJoinerAnd);
    return `${pieces}${pieceWord(pieces)}: ${division}`;
  }
  function couponActive() {
    return appliedCoupon === couponCode();
  }
  function payReais(value) {
    if (!value || !couponActive()) {
      return value;
    }
    return Math.round(value * DISCOUNT_RATE_IN_PERCENT) / CENTS_PER_REAL;
  }
  function syncSheetDeal() {
    document.querySelectorAll(".product-price-slot").forEach((slot) => {
      const offer = slot.querySelector(".price-offer[data-piece-price]");
      const piecePrice = piecePriceFromOffer(offer);
      const form = slot.closest("form");
      const base = piecePrice
        ? piecePrice * selectedCatalogPieces(form)
        : parseReais(offer?.querySelector(".price-value")?.textContent);
      if (!offer) {
        return;
      }
      let deal = slot.querySelector(".coupon-deal");
      if (!couponActive() || !base) {
        deal?.remove();
        return;
      }
      if (!deal) {
        deal = document.createElement("p");
        deal.className = "coupon-deal";
        deal.innerHTML = copy.text.couponAppliedPriceHtml;
        slot.appendChild(deal);
      }
      deal.querySelector(".price-strike").textContent = formatReais(base);
      deal.querySelector(".coupon-now").textContent = formatReais(payReais(base));
    });
  }
  function cartMessage() {
    const lines = [copy.text.cartCheckoutWhatsAppGreeting];
    cart.forEach((item, index) => {
      lines.push(`${index + 1}. ${item.name}`);
      if (item.personName) {
        lines.push(copy.text.cartSummaryNamePrefix + item.personName);
      }
      if (item.personAge) {
        lines.push(copy.text.cartSummaryAgePrefix + item.personAge);
      }
      if (item.personTheme) {
        lines.push(copy.text.cartSummaryThemePrefix + item.personTheme);
      }
      if (item.units) {
        lines.push(copy.text.cartSummaryPieceCountPrefix + item.units);
      }
      const breakdown = mixBreakdownLine(item);
      if (breakdown) {
        lines.push(breakdown);
      }
      if (item.gender) {
        lines.push(copy.text.cartMessageGenderPrefix + item.gender);
      }
      if (item.color) {
        lines.push(copy.text.cartMessagePrimaryColorPrefix + item.color);
      }
      if (item.eventDate) {
        lines.push(copy.text.cartMessageEventDatePrefix + formatEventDate(item.eventDate));
      }
      if (item.notes) {
        lines.push(copy.text.cartMessageWithObservations);
      }
      const unit = parseReais(item.price);
      const money = lineReais(item);
      if (unit) {
        lines.push(copy.text.cartMessageUnitPricePrefix + formatReais(unit));
      }
      if (money) {
        lines.push(copy.text.cartMessageLineTotalPrefix + formatReais(money));
      }
      lines.push(copy.text.cartMessageKitsInCartPrefix + item.quantity);
    });
    const kitsTotal = cart.reduce((sum, item) => sum + lineReais(item), 0);
    if (kitsTotal) {
      if (couponActive()) {
        lines.push(
          copy.text.cartSummaryCouponPrefix + couponCode() + copy.text.couponDiscountPercentSuffix,
        );
      }
      lines.push(copy.text.cartMessageCartTotalPrefix + formatReais(payReais(kitsTotal)));
    }
    const cep = readSavedCep();
    if (cep.replace(/\D/g, "").length === POSTAL_CODE_DIGIT_COUNT) {
      lines.push(copy.text.cartSummaryZipPrefix + cep);
    }
    return lines.join("\n");
  }
  function updateCartSendControl() {
    if (!cartSend) {
      return;
    }
    const total = cartTotal();
    if (total === 0) {
      cartSend.removeAttribute("href");
      cartSend.removeAttribute("rel");
      cartSend.removeAttribute("target");
      setControlDisabled(cartSend, false, copy.text.nothingInCartToSendToast);
      return;
    }
    const extra = window.__atelieThemeText ? `\n\n${window.__atelieThemeText}` : "";
    cartSend.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(cartMessage() + extra)}`;
    cartSend.rel = "noopener";
    cartSend.target = "_blank";
    setControlDisabled(cartSend, true, "");
  }
  function kitArt(name) {
    const card = [...document.querySelectorAll(".product-card")].find(
      (node) => node.querySelector("h3")?.textContent.trim() === name,
    );
    const image = card?.querySelector(".product-art");
    return {
      alt: image?.getAttribute("alt") || "",
      src: image?.getAttribute("src") || "",
    };
  }
  function applyCartLinePricing(prices, priced, money, baseMoney) {
    const line = prices.querySelector(".cart-line");
    if (!line) {
      return;
    }
    line.textContent = formatReais(money);
    const promotionApplies = Boolean(priced?.rule);
    const strikeLine = promotionApplies || couponActive();
    line.toggleAttribute("data-strike", strikeLine);
    let pay = prices.querySelector(".cart-pay");
    if (promotionApplies) {
      line.textContent = formatReais(baseMoney);
      if (!pay) {
        pay = document.createElement("strong");
        pay.className = "cart-pay";
        prices.append(pay);
      }
      pay.textContent = formatReais(couponActive() ? payReais(money) : money);
      return;
    }
    if (couponActive()) {
      if (!pay) {
        pay = document.createElement("strong");
        pay.className = "cart-pay";
        prices.append(pay);
      }
      pay.textContent = formatReais(payReais(money));
      return;
    }
    pay?.remove();
    line.textContent = formatReais(money);
  }
  function paintCartTotalValues(box, kitsTotal, kitsBaseTotal, promotionDiscount) {
    const showStrike = (couponActive() || promotionDiscount) && kitsTotal;
    if (showStrike) {
      box.innerHTML = copy.text.cartStrikePriceHtml;
      const strike = box.querySelector(".price-strike");
      const totalValue = box.querySelector("strong");
      if (strike) {
        strike.textContent = formatReais(promotionDiscount ? kitsBaseTotal : kitsTotal);
      }
      if (totalValue) {
        totalValue.textContent = formatReais(couponActive() ? payReais(kitsTotal) : kitsTotal);
      }
      return;
    }
    box.innerHTML = "<strong></strong>";
    const totalValue = box.querySelector("strong");
    if (totalValue) {
      totalValue.textContent = formatReais(kitsTotal);
    }
  }
  function renderCart(flags) {
    if (!cartToggle || !cartList || !cartCount || !cartSend) {
      return;
    }
    const total = cartTotal();
    const changed = lastCartTotal != null && lastCartTotal !== total;
    cartCount.textContent = String(total);
    cartCount.hidden = total === 0;
    const dockCount = document.querySelector("[data-part='cart-dock-count']");
    if (dockCount) {
      dockCount.textContent = String(total);
      dockCount.hidden = total === 0;
    }
    if (changed) {
      if (prefersReduce()) {
        cartToggle.removeAttribute("data-bump");
        cartCount.removeAttribute("data-bump");
      } else {
        bump(cartToggle);
        bump(document.querySelector("[data-part='cart-edge']"));
        bump(document.querySelector("[data-part='cart-dock']"));
      }
    }
    lastCartTotal = total;
    cartToggle.setAttribute(
      "aria-label",
      total
        ? `${copy.text.openCartWithCountAriaPrefix + total} ${total === 1 ? copy.text.cartKitSingular : copy.text.cartKitPlural}`
        : copy.text.openCartAriaLabel,
    );
    cartList.replaceChildren();
    cart.forEach((item, index) => {
      const row = document.createElement("li");
      row.className = "cart-item";
      if (flags && flags.enterIndex === index && !prefersReduce()) {
        row.setAttribute("data-in", "");
      }
      if (flags && flags.tickIndex === index && !prefersReduce()) {
        row.setAttribute("data-tick", "");
      }
      row.innerHTML = `${
        copy.text.cartItemThumbnailHtml +
        copy.text.cartItemCopyHtml +
        copy.text.cartQuantityWrapperHtml +
        copy.text.cartDecreaseQuantityButtonHtml
      }<span></span>${copy.text.cartIncreaseQuantityButtonHtml}</div>${copy.text.cartRemoveItemButtonHtml}`;
      const art = kitArt(item.name);
      const thumb = row.querySelector(".cart-thumb");
      if (thumb instanceof HTMLImageElement) {
        thumb.src = item.image ? assetPath(item.image) : art.src;
        thumb.alt = item.imageAlt || art.alt || item.name;
        if (!thumb.src) {
          thumb.hidden = true;
        }
      }
      const title = row.querySelector("strong");
      if (title) {
        title.textContent = item.name;
      }
      const openPage = () => {
        const href = item.page || KIT_PAGES[item.name];
        if (href) {
          location.href = href;
        }
      };
      thumb?.addEventListener("click", openPage);
      title?.addEventListener("click", openPage);
      row.addEventListener("click", (event) => {
        if (event.target.closest("button")) {
          return;
        }
        openPage();
      });
      const prices = row.querySelector(".cart-prices");
      const priced = resolvedUnitForCartItem(item);
      const unit = priced ? priced.final : parseReais(item.price);
      const money = lineReais(item);
      const baseMoney = baseLineReais(item);
      if (!unit || !(prices instanceof HTMLElement)) {
        if (prices instanceof HTMLElement) {
          prices.hidden = true;
        }
      } else {
        prices.hidden = false;
        const unitElement = prices.querySelector(".cart-unit");
        if (unitElement) {
          unitElement.textContent = formatReais(unit) + copy.text.perPieceSuffix;
        }
        applyCartLinePricing(prices, priced, money, baseMoney);
      }
      const person = [
        item.personName,
        item.personAge,
        item.personTheme,
        item.gender,
        item.color && copy.text.colorWordPrefix + item.color,
        formatEventDate(item.eventDate),
      ]
        .map((part) => (part || "").trim())
        .filter(Boolean)
        .join(" · ");
      const personElement = row.querySelector(".cart-person");
      if (personElement) {
        personElement.textContent = person;
        personElement.hidden = !person;
      }
      if ((item.notes || "").trim()) {
        const note = document.createElement("span");
        note.className = "cart-notes";
        note.textContent = copy.text.cartMessageWithObservations;
        personElement?.after(note);
      }
      const quantity = row.querySelector(".cart-quantity span");
      if (quantity) {
        quantity.textContent = String(packOf(item));
      }
      if (quantity && flags && flags.tickIndex === index && !prefersReduce()) {
        quantity.setAttribute(flags.tickDirection === "down" ? "data-down" : "data-up", "");
      }
      row.dataset.index = String(index);
      cartList.appendChild(row);
    });
    const kitsTotal = cart.reduce((sum, item) => sum + lineReais(item), 0);
    const kitsBaseTotal = cart.reduce((sum, item) => sum + baseLineReais(item), 0);
    const promotionDiscount = kitsBaseTotal > kitsTotal;
    const foot = document.querySelector(".cart-foot");
    if (foot) {
      let totalElement = foot.querySelector(".cart-total");
      if (!totalElement) {
        totalElement = document.createElement("p");
        totalElement.className = "cart-total";
        totalElement.innerHTML = copy.text.cartTotalRowHtml;
      }
      const totalLabel = totalElement.querySelector(copy.text.cartScopeFirstSpanSelector);
      if (totalLabel) {
        totalLabel.textContent = copy.text.cartTotalLabel;
      }
      const freight = foot.querySelector(".freight");
      if (freight) {
        freight.after(totalElement);
      } else {
        foot.append(totalElement);
      }
      const box = totalElement.querySelector(".cart-total-values");
      if (box) {
        paintCartTotalValues(box, kitsTotal, kitsBaseTotal, promotionDiscount);
      }
      totalElement.hidden = kitsTotal === 0;
    }
    syncSheetDeal();
    if (cartEmpty) {
      cartEmpty.hidden = cart.length > 0;
    }
    if (cartClear) {
      syncClearTip();
    }
    updateCartSendControl();
    if (window.__atelieOrdersReady) {
      refreshOrderLinks();
    }
  }
  function orderText() {
    const bits = [];
    if (isCartReady && cart.length) {
      bits.push(cartMessage());
    }
    if (window.__atelieThemeText) {
      bits.push(window.__atelieThemeText);
    }
    return bits.join("\n\n");
  }
  function refreshOrderLinks() {
    const text = orderText();
    document.querySelectorAll("[data-order='whatsapp']").forEach((link) => {
      link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text || emptyOrder)}`;
      link.removeAttribute("aria-disabled");
    });
    const orderComposerSend = document.querySelector("[data-part='composer-send']");
    if (orderComposerSend) {
      if (!text) {
        orderComposerSend.removeAttribute("href");
        setControlDisabled(orderComposerSend, false, copy.text.addKitOrThemeToSendToast);
      } else {
        orderComposerSend.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
        setControlDisabled(orderComposerSend, true, "");
      }
    }
  }
  let undoSnapshot = null;
  let undoRemove = null;
  let cartToastApi = null;
  function cartToast() {
    return document.querySelector("[data-part='cart-toast']");
  }
  function syncClearTip() {
    setControlDisabled(cartClear, cart.length > 0, copy.text.nothingToEmptyCartToast);
  }
  function cartHasUndo() {
    return undoSnapshot != null || undoRemove != null;
  }
  function finishUndoWindow() {
    undoSnapshot = null;
    undoRemove = null;
    cartToastApi?.hide();
    syncClearTip();
  }
  function clearUndoState() {
    finishUndoWindow();
  }
  function initializeCartToast() {
    const toast = cartToast();
    if (!toast || cartToastApi) {
      return;
    }
    cartToastApi = wireUndoToast(toast, {
      closeSelector: "[data-part='cart-toast-close']",
      hasUndo: cartHasUndo,
      hideVisual: () => {
        toast.removeAttribute("data-open");
        if (prefersReduce()) {
          toast.hidden = true;
          return;
        }
        window.setTimeout(() => {
          if (!toast.hasAttribute("data-open")) {
            toast.hidden = true;
          }
        }, CART_TOAST_HIDE_DELAY_IN_MILLISECONDS);
      },
      onClose: () => {
        undoSnapshot = null;
        undoRemove = null;
        syncClearTip();
      },
      onUndo: restoreCartUndo,
      showVisual: () => {
        toast.hidden = false;
        toast.setAttribute("data-open", "");
      },
      undoSelector: "[data-part='cart-toast-undo']",
    });
  }
  function showCartToast(messageText) {
    const toast = cartToast();
    if (!toast) {
      return;
    }
    initializeCartToast();
    const message = toast.querySelector(".cart-toast-message");
    if (message) {
      message.textContent = messageText;
    }
    cartToastApi.show();
  }
  function restoreCartUndo() {
    if (undoSnapshot) {
      cart = undoSnapshot;
      undoSnapshot = null;
      undoRemove = null;
      saveCart();
      return;
    }
    if (!undoRemove) {
      return;
    }
    const entry = undoRemove;
    undoRemove = null;
    undoSnapshot = null;
    cart.splice(entry.index, 0, entry.item);
    saveCart({ enterIndex: entry.index });
  }
  function rememberRemovedItem(index, item) {
    undoSnapshot = null;
    undoRemove = { index, item: { ...item } };
    showCartToast(copy.text.itemRemovedToast);
  }
  cartClear?.addEventListener("click", () => {
    if (!cart.length) {
      return;
    }
    undoRemove = null;
    undoSnapshot = cart.map((item) => ({ ...item }));
    cart = [];
    saveCart();
    showCartToast(copy.text.cartClearedToast);
  });
  initializeCartToast();
  function samePersonal(item, person) {
    return (
      (item.personName || "") === (person.name || "") &&
      (item.personAge || "") === (person.age || "") &&
      (item.personTheme || "") === (person.theme || "") &&
      (item.units || "") === (person.units || "") &&
      (item.gender || "") === (person.gender || "") &&
      (item.color || "") === (person.color || "") &&
      (item.eventDate || "") === (person.date || "") &&
      (item.notes || "") === (person.notes || "")
    );
  }
  function currentProductPath() {
    const path = location.pathname;
    if (!path.includes("/produtos/")) {
      return "";
    }
    let file = "";
    for (const part of path.split("/")) {
      if (part.length > 0) {
        file = part;
      }
    }
    return file ? `/produtos/${file}` : "";
  }
  function addKit(name, price, image, imageAlt, person = {}) {
    if (undoSnapshot || undoRemove) {
      clearUndoState();
    }
    const found = cart.find((item) => item.name === name && samePersonal(item, person));
    if (found) {
      found.quantity = Math.min(MAXIMUM_ITEM_QUANTITY, found.quantity + 1);
      if (image) {
        found.image = image;
      }
      if (imageAlt) {
        found.imageAlt = imageAlt;
      }
      saveCart({ tickDirection: "up", tickIndex: cart.indexOf(found) });
    } else {
      cart.push({
        color: person.color || "",
        eventDate: person.date || "",
        gender: person.gender || "",
        image: image || "",
        imageAlt: imageAlt || "",
        name,
        notes: person.notes || "",
        page: currentProductPath() || KIT_PAGES[name] || "",
        personAge: person.age || "",
        personName: person.name || "",
        personTheme: person.theme || "",
        price: price && price !== copy.text.madeToOrder ? price : "",
        quantity: 1,
        units: person.units || "",
      });
      saveCart({ enterIndex: cart.length - 1 });
    }
  }
  let lockedScrollY = 0;
  function _blockCartScroll(event) {
    if (!document.documentElement.hasAttribute("data-cart-lock")) {
      return;
    }
    if (event.target.closest?.(".cart-scroll")) {
      return;
    }
    event.preventDefault();
  }
  function _blockCartKeys(event) {
    if (!document.documentElement.hasAttribute("data-cart-lock")) {
      return;
    }
    const keys = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "];
    if (!keys.includes(event.key)) {
      return;
    }
    if (event.target.closest?.(".cart-dialog")) {
      return;
    }
    event.preventDefault();
  }
  function _holdCartScroll() {
    const main = document.querySelector("main");
    if (!document.documentElement.hasAttribute("data-cart-lock") || !main) {
      return;
    }
    if (main.scrollTop !== lockedScrollY) {
      main.scrollTop = lockedScrollY;
    }
  }
  function setPageScroll(locked) {
    const root = document.documentElement;
    const main = document.querySelector("main");
    const on = root.hasAttribute("data-cart-lock");
    if (locked === on) {
      return;
    }
    root.toggleAttribute("data-cart-lock", locked);
    if (!main) {
      return;
    }
    if (locked) {
      lockedScrollY = main.scrollTop;
      main.style.overflow = "hidden";
      return;
    }
    main.style.overflow = "";
    if (main.scrollTop !== lockedScrollY) {
      main.scrollTop = lockedScrollY;
    }
  }
  document.addEventListener(
    "wheel",
    (event) => {
      if (!document.documentElement.hasAttribute("data-cart-lock")) {
        return;
      }
      if (event.target.closest(".cart-scroll")) {
        return;
      }
      event.preventDefault();
    },
    { passive: false },
  );
  const cartEdge = document.createElement("button");
  cartEdge.type = "button";
  cartEdge.dataset.part = "cart-edge";
  cartEdge.className = "cart-edge";
  cartEdge.setAttribute("aria-label", copy.text.cartLabel);
  cartEdge.dataset.tip = copy.text.cartLabel;
  cartEdge.dataset.tipPosition = "left";
  cartEdge.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M3.5 5h2.2l1.7 9.4a1.4 1.4 0 0 0 1.4 1.1h8.2a1.4 1.4 0 0 0 1.4-1.1L20.2 8H7.2"/><circle cx="10" cy="19.2" r="1.35" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17" cy="19.2" r="1.35" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
  cartEdge.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (cartPanel && !cartPanel.hidden && cartPanel.hasAttribute("data-open")) {
      closeCart();
    } else {
      openCart();
    }
  });
  document.body.appendChild(cartEdge);
  function syncCartEdgeVisibility() {
    const narrow = window.matchMedia("(max-width: 45rem)").matches;
    cartEdge.hidden = narrow;
  }
  const pageTip = document.createElement("div");
  pageTip.className = "fixed-tip";
  pageTip.setAttribute("aria-hidden", "true");
  pageTip.hidden = true;
  document.body.appendChild(pageTip);
  let pageTipHost = null;
  function openCart() {
    if (!cartPanel) {
      return;
    }
    const header = document.querySelector(".header");
    const offset = header ? Math.round(header.getBoundingClientRect().height) : 0;
    document.documentElement.style.setProperty("--header-offset", `${offset}px`);
    cartCloseToken += 1;
    setPageScroll(true);
    cartPanel.hidden = false;
    cartPanel.removeAttribute("data-closing");
    cartEdge.dataset.tip = copy.text.closeButton;
    cartEdge.setAttribute("aria-label", copy.text.closeCartAriaLabel);
    if (prefersReduce()) {
      cartPanel.setAttribute("data-open", "");
    } else {
      cartPanel.removeAttribute("data-open");
      void cartPanel.offsetWidth;
      cartPanel.setAttribute("data-open", "");
      cartList?.querySelectorAll(".cart-item").forEach((row, index) => {
        row.removeAttribute("data-in");
        row.style.animationDelay = `${Math.min(index, CART_ROW_STAGGER_LIMIT) * CART_ROW_STAGGER_IN_MILLISECONDS}ms`;
        void row.offsetWidth;
        row.setAttribute("data-in", "");
      });
    }
    if (cartClose && document.activeElement === cartClose) {
      cartClose.blur();
    }
    if (pageTipHost === cartClose) {
      pageTipHost = null;
      hideTipElement(pageTip);
    }
  }
  function finishClose() {
    if (!cartPanel || cartPanel.hidden) {
      return;
    }
    cartPanel.hidden = true;
    cartPanel.removeAttribute("data-open");
    cartPanel.removeAttribute("data-closing");
    cartEdge.dataset.tip = copy.text.cartLabel;
    cartEdge.setAttribute("aria-label", copy.text.cartLabel);
    setPageScroll(false);
    cartToggle?.focus({ preventScroll: true });
  }
  function closeCart() {
    if (!cartPanel || cartPanel.hidden) {
      return;
    }
    const token = cartCloseToken + 1;
    cartCloseToken = token;
    if (prefersReduce()) {
      finishClose();
      return;
    }
    cartPanel.removeAttribute("data-open");
    cartPanel.setAttribute("data-closing", "");
    const dialog = cartPanel.querySelector(".cart-dialog");
    let hasSettled = false;
    const done = () => {
      if (hasSettled || token !== cartCloseToken) {
        return;
      }
      hasSettled = true;
      finishClose();
    };
    const onEnd = (event) => {
      if (event.target !== dialog || event.propertyName !== "transform") {
        return;
      }
      dialog.removeEventListener("transitionend", onEnd);
      done();
    };
    dialog?.addEventListener("transitionend", onEnd);
    window.setTimeout(done, CART_CLOSE_FALLBACK_IN_MILLISECONDS);
  }
  function assetPath(src) {
    if (!src) {
      return "";
    }
    try {
      return new URL(src, location.href).pathname;
    } catch {
      return src;
    }
  }
  const GENDER_COLORS = {
    Menina: "var(--color-rose-460)",
    Menino: "var(--color-sky-250)",
  };
  const GOLD_HEX = new Set([
    "var(--personalization-accent-princess)",
    "var(--personalization-art-gold-deep)",
    "var(--personalization-art-gold-pale)",
    "var(--personalization-art-gold-soft)",
    "var(--personalization-art-gold-yellow)",
    "var(--personalization-art-gold-warm)",
  ]);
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
  const productSvgCache = new Map();
  let productArtTimer = 0;
  let productArtKey = "";
  let genderReady = Promise.resolve();
  async function primeGender(form) {
    const stage = document.querySelector(".product-stage");
    const src = productPreviewImageSource(stage);
    if (!form || !src) {
      return;
    }
    if (!src || form.querySelector("[name=person-gender]:checked")) {
      return;
    }
    let raw = productSvgCache.get(src);
    if (!raw) {
      try {
        const response = await fetch(src);
        if (!response.ok) {
          return;
        }
        raw = await response.text();
        productSvgCache.set(src, raw);
      } catch {
        return;
      }
    }
    let pink = 0;
    let blue = 0;
    raw.replace(/#([0-9a-fA-F]{6})\b/g, (hex) => {
      const [h, s, l] = hslFromHex(hex);
      if (s < GENDER_SATURATION_LIMIT || l > GENDER_LIGHTNESS_LIMIT) {
        return hex;
      }
      if (h >= PINK_HUE_WRAP_START_IN_DEGREES || h <= PINK_HUE_WRAP_END_IN_DEGREES) {
        pink += 1;
      } else if (h >= BLUE_HUE_MINIMUM_IN_DEGREES && h <= BLUE_HUE_MAXIMUM_IN_DEGREES) {
        blue += 1;
      }
      return hex;
    });
    if (pink > 0 && pink >= blue) {
      const radio = form.querySelector('[name=person-gender][value="Menina"]');
      if (radio) {
        radio.checked = true;
      }
      return;
    }
    if (blue > pink) {
      const radio = form.querySelector('[name=person-gender][value="Menino"]');
      if (radio) {
        radio.checked = true;
      }
      const picker = form.querySelector("[data-color-picker]");
      const input = picker?.querySelector('input[type="color"]');
      if (picker && input && input.dataset.touched !== "1") {
        paintColorPicker(picker, GENDER_COLORS.Menino, false);
      }
    }
  }
  function syncCustomSwatchState(picker, hex) {
    const custom = picker.querySelector(".color-custom");
    if (!custom) {
      return;
    }
    const normalized = String(hex || "").toLowerCase();
    const matchesPreset = [...picker.querySelectorAll(".color-dot")].some(
      (dot) => (dot.dataset.color || "").toLowerCase() === normalized,
    );
    custom.toggleAttribute("data-active", !matchesPreset && normalized.length > 0);
    if (normalized.length > 0) {
      custom.setAttribute("data-tip", normalized.toUpperCase());
    }
  }
  function paintColorPicker(picker, hex, markTouched) {
    const input = picker.querySelector('input[type="color"]');
    if (!input) {
      return;
    }
    const color = colorToHex(hex || input.value || "var(--color-rose-460)");
    input.value = color;
    picker.style.setProperty("--picked", color);
    const hexLabel = picker.querySelector(".color-hex");
    if (hexLabel) {
      hexLabel.textContent = color.toUpperCase();
    }
    syncCustomSwatchState(picker, color);
    picker.querySelectorAll(".color-dot").forEach((dot) => {
      const on = (dot.dataset.color || "").toLowerCase() === color;
      dot.toggleAttribute("data-active", on);
      dot.setAttribute("aria-pressed", String(on));
      if (!markTouched || !on) {
        return;
      }
      dot.removeAttribute("data-selected");
      void dot.offsetWidth;
      dot.setAttribute("data-selected", "");
    });
    if (markTouched) {
      input.dataset.touched = "1";
    }
    if (picker.closest(".product-personal")) {
      syncProductPreviewColorVariables(picker.closest(".product-personal"));
      scheduleProductArt();
    }
    if (window.__ateliePaintComposer) {
      window.__ateliePaintComposer(picker, color);
    }
  }
  document.querySelectorAll("[data-color-picker]").forEach((picker) => {
    const input = picker.querySelector('input[type="color"]');
    if (!input) {
      return;
    }
    paintColorPicker(picker, input.value, false);
    picker.querySelectorAll(".color-dot").forEach((dot) => {
      dot.addEventListener("click", () => paintColorPicker(picker, dot.dataset.color, true));
    });
    input.addEventListener("input", () => paintColorPicker(picker, input.value, true));
  });
  document.querySelectorAll(".product-personal, #custom-order-form").forEach((form) => {
    form.querySelectorAll("[name=person-gender], [name=genero]").forEach((radio) => {
      radio.addEventListener("change", () => {
        const picker = form.querySelector("[data-color-picker]");
        const input = picker?.querySelector('input[type="color"]');
        if (!picker || !input || input.dataset.touched === "1") {
          return;
        }
        paintColorPicker(picker, GENDER_COLORS[radio.value] || input.value, false);
      });
    });
  });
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
    const target = hexHue(color || "var(--color-rose-460)");
    return svgText.replace(/#([0-9a-fA-F]{6})\b/g, (hex) => shiftKitColor(hex, target));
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
      theme: form.querySelector("[name=person-theme]")?.value.trim() || "",
      units: form.querySelector("[name=person-units]:checked")?.value || "10",
    };
  }
  function artKey(state) {
    return `${state.src}|${state.color}|${state.background}|${state.units}|${state.theme}`;
  }
  function personalizationPlaceholders() {
    return {
      age: copy.text.personalizationPreviewPlaceholderAge,
      name: copy.text.personalizationPreviewPlaceholderName,
    };
  }
  function writeArtCopy(svg, state) {
    syncPersonalizationArtCopy(svg, state, personalizationPlaceholders());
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
  function addCircle(svg, parent, cx, cy, r, fill) {
    const node = svgNode(svg, "circle");
    node.setAttribute("cx", String(cx));
    node.setAttribute("cy", String(cy));
    node.setAttribute("r", String(r));
    node.setAttribute("fill", fill);
    parent.appendChild(node);
    return node;
  }
  function themeKind(theme) {
    return resolvePersonalizationThemeKind(theme || "");
  }
  function themeSvgPath(key) {
    const value = copy.text[key];
    if (typeof value !== "string" || value.length === 0) {
      return null;
    }
    return value;
  }
  function setThemePath(node, key) {
    const pathValue = themeSvgPath(key);
    if (pathValue == null) {
      return false;
    }
    node.setAttribute("d", pathValue);
    return true;
  }
  function drawThemeMark(svg, parent, theme) {
    const kind = themeKind(theme);
    if (!kind) {
      return;
    }
    const mark = svgNode(svg, "g");
    mark.setAttribute("class", "art-theme-mark");
    mark.setAttribute("data-kind", kind);
    mark.setAttribute("transform", `translate(0 ${BALLERINA_MARK_OFFSET_Y_IN_PIXELS}) scale(1.05)`);
    switch (kind) {
      case PersonalizationThemeKind.Princess: {
        const crown = svgNode(svg, "path");
        if (setThemePath(crown, "themeSvgMountainPath")) {
          crown.setAttribute("fill", "var(--personalization-accent-princess)");
          mark.appendChild(crown);
        }
        addCircle(
          svg,
          mark,
          PRINCESS_LEFT_X_IN_PIXELS,
          PRINCESS_GEM_Y_IN_PIXELS,
          PRINCESS_GEM_RADIUS_IN_PIXELS,
          "var(--color-rose-460)",
        );
        addCircle(svg, mark, 0, 0, PRINCESS_CENTER_RADIUS_IN_PIXELS, "var(--color-neutral-110)");
        addCircle(
          svg,
          mark,
          PRINCESS_RIGHT_X_IN_PIXELS,
          PRINCESS_GEM_Y_IN_PIXELS,
          PRINCESS_GEM_RADIUS_IN_PIXELS,
          "var(--color-rose-460)",
        );
        break;
      }
      case PersonalizationThemeKind.Safari: {
        addCircle(
          svg,
          mark,
          0,
          SAFARI_FACE_Y_IN_PIXELS,
          SAFARI_FACE_RADIUS_IN_PIXELS,
          "var(--personalization-accent-safari)",
        );
        [
          [SAFARI_SPOT_LEFT_X_IN_PIXELS, SAFARI_SPOT_LEFT_Y_IN_PIXELS],
          [SAFARI_SPOT_TOP_LEFT_X_IN_PIXELS, SAFARI_SPOT_TOP_Y_IN_PIXELS],
          [SAFARI_SPOT_TOP_RIGHT_X_IN_PIXELS, SAFARI_SPOT_TOP_Y_IN_PIXELS],
          [SAFARI_SPOT_RIGHT_X_IN_PIXELS, SAFARI_SPOT_RIGHT_Y_IN_PIXELS],
        ].forEach(([x, y]) =>
          addCircle(
            svg,
            mark,
            x,
            y,
            SAFARI_SPOT_RADIUS_IN_PIXELS,
            "var(--personalization-art-safari-deep)",
          ),
        );
        const leaf = svgNode(svg, "path");
        if (setThemePath(leaf, "themeSvgHillPath")) {
          leaf.setAttribute("fill", "var(--personalization-art-green-dark)");
          mark.appendChild(leaf);
        }
        break;
      }
      case PersonalizationThemeKind.Dinosaur: {
        const dino = svgNode(svg, "path");
        if (setThemePath(dino, "themeSvgCloudPath")) {
          dino.setAttribute("fill", "var(--personalization-accent-dinosaur)");
          mark.appendChild(dino);
        }
        addCircle(
          svg,
          mark,
          DINO_EYE_X_IN_PIXELS,
          0,
          DINO_EYE_RADIUS_IN_PIXELS,
          "var(--color-neutral-340)",
        );
        break;
      }
      case PersonalizationThemeKind.Unicorn: {
        const horn = svgNode(svg, "path");
        if (setThemePath(horn, "themeSvgSmallStarPath")) {
          horn.setAttribute("fill", "var(--personalization-accent-princess)");
          mark.appendChild(horn);
        }
        addCircle(
          svg,
          mark,
          UNICORN_LEFT_X_IN_PIXELS,
          UNICORN_LEFT_Y_IN_PIXELS,
          UNICORN_LEFT_RADIUS_IN_PIXELS,
          "var(--personalization-accent-unicorn)",
        );
        addCircle(
          svg,
          mark,
          UNICORN_RIGHT_X_IN_PIXELS,
          UNICORN_RIGHT_Y_IN_PIXELS,
          UNICORN_RIGHT_RADIUS_IN_PIXELS,
          "var(--personalization-accent-butterfly)",
        );
        const star = svgNode(svg, "path");
        if (setThemePath(star, "themeSvgMediumStarPath")) {
          star.setAttribute("fill", "var(--personalization-art-gold-pale)");
          mark.appendChild(star);
        }
        break;
      }
      case PersonalizationThemeKind.Hero: {
        const shield = svgNode(svg, "path");
        if (setThemePath(shield, "themeSvgHeartPath")) {
          shield.setAttribute("fill", "var(--color-sky-250)");
          mark.appendChild(shield);
        }
        const star = svgNode(svg, "path");
        if (setThemePath(star, "themeSvgLargeStarPath")) {
          star.setAttribute("fill", "var(--personalization-art-gold-pale)");
          mark.appendChild(star);
        }
        break;
      }
      case PersonalizationThemeKind.Ballerina: {
        const skirt = svgNode(svg, "ellipse");
        skirt.setAttribute("cx", "0");
        skirt.setAttribute("cy", String(BALLERINA_SKIRT_CENTER_Y_IN_PIXELS));
        skirt.setAttribute("rx", String(BALLERINA_SKIRT_RADIUS_X_IN_PIXELS));
        skirt.setAttribute("ry", String(BALLERINA_SKIRT_RADIUS_Y_IN_PIXELS));
        skirt.setAttribute("fill", "var(--personalization-accent-butterfly)");
        mark.appendChild(skirt);
        addCircle(
          svg,
          mark,
          0,
          BALLERINA_HEAD_CENTER_Y_IN_PIXELS,
          BALLERINA_HEAD_RADIUS_IN_PIXELS,
          "var(--personalization-art-pink-light)",
        );
        const slipper = svgNode(svg, "path");
        slipper.setAttribute("d", "M-10 12 Q0 18 12 10 L8 14 Q0 20 -8 14 Z");
        slipper.setAttribute("fill", "var(--personalization-accent-ballerina)");
        mark.appendChild(slipper);
        break;
      }
      case PersonalizationThemeKind.Butterfly: {
        BUTTERFLY_WING_LAYOUTS.forEach((wing) =>
          addCircle(svg, mark, wing.x, wing.y, BUTTERFLY_WING_RADIUS_IN_PIXELS, wing.fill),
        );
        const body = svgNode(svg, "ellipse");
        body.setAttribute("cx", "0");
        body.setAttribute("cy", "0");
        body.setAttribute("rx", "2.5");
        body.setAttribute("ry", "14");
        body.setAttribute("fill", "var(--color-neutral-340)");
        mark.appendChild(body);
        break;
      }
    }
    if (kind === PersonalizationThemeKind.Other) {
      const star = svgNode(svg, "path");
      if (setThemePath(star, "themeSvgDecorStarPath")) {
        star.setAttribute("fill", "var(--personalization-accent-princess)");
        mark.appendChild(star);
      }
      const word = svgNode(svg, "text");
      word.setAttribute("class", "art-theme");
      word.setAttribute("text-anchor", "middle");
      word.setAttribute("y", "12");
      word.setAttribute("font-family", "Nunito, Trebuchet MS, sans-serif");
      word.setAttribute("font-size", "9");
      word.setAttribute("font-weight", "800");
      word.setAttribute("fill", "var(--color-rose-530)");
      word.textContent = theme;
      mark.appendChild(word);
    }
    parent.appendChild(mark);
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
    group.setAttribute("transform", `translate(${cx} ${cy})`);
    drawThemeMark(svg, group, state.theme);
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
    addQuantityBubble(svg, state);
    writeArtCopy(svg, state);
  }
  function scheduleProductArt() {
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
  async function buildProductArt(state, key) {
    await genderReady;
    const fresh = productArtState();
    if (!fresh || artKey(fresh) !== key) {
      return;
    }
    const stage = document.querySelector(".product-stage");
    if (!stage || !fresh.src) {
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
    if (current && artKey(current) !== key) {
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
    stage.appendChild(svg);
    addArtCopy(svg, fresh);
    productArtKey = key;
  }
  function syncProductCaption(form) {
    const stage = document.querySelector(".product-stage");
    if (!stage || !form) {
      return;
    }
    const name = form.querySelector("[name=person-name]")?.value.trim() || "";
    const age = form.querySelector("[name=person-age]")?.value.trim() || "";
    const theme = form.querySelector("[name=person-theme]")?.value.trim() || "";
    const nameElement = stage.querySelector("[data-caption=name]");
    const ageElement = stage.querySelector("[data-caption=age]");
    const themeElement = stage.querySelector("[data-caption=theme]");
    const placeholders = personalizationPlaceholders();
    const caption = stage.querySelector(".product-caption");
    const captionName = name || placeholders.name;
    const captionAge = age ? formatPersonalizationAgeLabel(age) : placeholders.age;
    if (nameElement) {
      nameElement.textContent = captionName;
      nameElement.toggleAttribute("data-muted", !name);
    }
    if (ageElement) {
      ageElement.textContent = captionAge;
      ageElement.toggleAttribute("data-muted", !age);
    }
    if (themeElement) {
      themeElement.textContent = theme;
      themeElement.toggleAttribute("data-muted", !theme);
    }
    caption?.toggleAttribute("data-empty", !(name || age || theme));
    scheduleProductArt();
  }
  function catalogGender() {
    const value = (new URLSearchParams(location.search).get("genero") || "").trim().toLowerCase();
    if (value === "menina" || value === "meninas") {
      return copy.text.genderGirl;
    }
    if (value === "menino" || value === "meninos") {
      return copy.text.genderBoy;
    }
    return "";
  }
  function applyCatalogGender(form) {
    const gender = catalogGender();
    if (!gender) {
      return false;
    }
    const radio = form.querySelector(`[name=person-gender][value="${gender}"]`);
    if (!radio) {
      return false;
    }
    radio.checked = true;
    radio.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }
  document.querySelectorAll(".product-personal").forEach((form) => {
    applyCatalogGender(form);
    genderReady = primeGender(form);
    const themeInput = form.querySelector("[name=person-theme]");
    const custom = form.querySelector("[name=person-theme-custom]");
    const customWrap = form.querySelector("[data-field='theme']");
    const setTheme = (value) => {
      if (themeInput) {
        themeInput.value = value;
      }
      syncProductCaption(form);
    };
    form.querySelectorAll("[name=theme-pick]").forEach((radio) => {
      radio.addEventListener("change", () => {
        const other = radio.value === "outro";
        if (customWrap) {
          customWrap.hidden = !other;
        }
        const stage = document.querySelector(".product-stage");
        if (stage && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          stage.removeAttribute("data-theme-in");
          void stage.offsetWidth;
          stage.setAttribute("data-theme-in", "");
        }
        setTheme(other ? custom?.value.trim() || "" : radio.value);
        if (other) {
          custom?.focus();
        }
      });
    });
    custom?.addEventListener("input", () => setTheme(custom.value.trim()));
    form
      .querySelector("[name=person-name]")
      ?.addEventListener("input", () => syncProductCaption(form));
    form
      .querySelector("[name=person-age]")
      ?.addEventListener("input", () => syncProductCaption(form));
    form.querySelector("[name=person-notes]")?.addEventListener("input", () => {
      syncProductCaption(form);
      scheduleProductArt();
    });
    form.querySelectorAll("[name=person-units]").forEach((radio) => {
      radio.addEventListener("change", () => {
        syncProductPiecePrices();
        syncSheetDeal();
        scheduleProductArt();
      });
    });
    syncProductCaption(form);
    scheduleProductArt();
  });
  document.querySelectorAll("button.button-buy-whatsapp").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const root = button.closest(".product-card, .product-detail");
      const name = root?.querySelector(copy.text.headingSelectorsForAnimation)?.textContent.trim();
      const offer = root?.querySelector(".price-offer[data-piece-price]");
      const piecePrice = piecePriceFromOffer(offer);
      const price = piecePrice
        ? formatReais(piecePrice)
        : root?.querySelector(".price-value")?.textContent.trim();
      const image = root?.querySelector(".product-art, .product-photo");
      const form = root?.querySelector(".product-personal");
      const person = {
        age: form?.querySelector("[name=person-age]")?.value.trim() || "",
        color: form?.querySelector("[name=person-color]")?.value.trim() || "",
        date: form?.querySelector("[name=person-date]")?.value.trim() || "",
        gender: form?.querySelector("[name=person-gender]:checked")?.value.trim() || "",
        name: form?.querySelector("[name=person-name]")?.value.trim() || "",
        notes: form?.querySelector("[name=person-notes]")?.value.trim() || "",
        theme: form?.querySelector("[name=person-theme]")?.value.trim() || "",
        units: form?.querySelector("[name=person-units]:checked")?.value.trim() || "",
      };
      if (!name) {
        return;
      }
      addKit(
        name,
        price,
        assetPath(image?.currentSrc || image?.src || image?.getAttribute("src") || ""),
        image?.alt || name,
        person,
      );
      flyProductToCart(image || root);
      if (sessionStorage.getItem("atelie-cart-opened") === "1") {
        return;
      }
      sessionStorage.setItem("atelie-cart-opened", "1");
      if (cartPanel?.hidden) {
        openCart();
      }
    });
  });
  function flyProductToCart(fromElement) {
    if (prefersReduce() || !fromElement || !cartToggle || !fromElement.animate) {
      return;
    }
    const start = fromElement.getBoundingClientRect();
    const end = cartToggle.getBoundingClientRect();
    if (start.width < FLY_MINIMUM_SIZE_IN_PIXELS || start.height < FLY_MINIMUM_SIZE_IN_PIXELS) {
      return;
    }
    const ghost = fromElement.cloneNode(true);
    ghost.setAttribute("data-cart-fly", "");
    ghost.setAttribute("aria-hidden", "true");
    ghost.removeAttribute("id");
    const sx = start.left + start.width / CENTER_DIVISOR;
    const sy = start.top + start.height / CENTER_DIVISOR;
    const ex = end.left + end.width / CENTER_DIVISOR;
    const ey = end.top + end.height / CENTER_DIVISOR;
    const cx = sx + (ex - sx) * FLY_CURVE_RATIO;
    const cy =
      Math.min(sy, ey) -
      Math.min(
        FLY_ARC_HEIGHT_IN_PIXELS,
        Math.max(FLY_ARC_MINIMUM_IN_PIXELS, Math.abs(ex - sx) * FLY_ARC_SPAN_RATIO),
      );
    ghost.style.left = "0px";
    ghost.style.top = "0px";
    ghost.style.width = `${start.width}px`;
    ghost.style.height = `${start.height}px`;
    ghost.style.offsetPath = `path("M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}")`;
    ghost.style.offsetRotate = "0deg";
    ghost.style.offsetAnchor = "center";
    document.body.appendChild(ghost);
    const flight = ghost.animate(
      [
        {
          offsetDistance: "0%",
          opacity: 1,
          transform: copy.text.themeIntroScaleRotate,
        },
        {
          offsetDistance: "55%",
          opacity: 1,
          transform: copy.text.themeIdleScaleRotate,
        },
        {
          offsetDistance: "100%",
          opacity: FLY_END_OPACITY,
          transform: copy.text.themeExitScaleRotate,
        },
      ],
      {
        duration: FLY_TO_CART_DURATION_IN_MILLISECONDS,
        easing: copy.text.themeRevealEaseBezier,
        fill: "forwards",
      },
    );
    flight.onfinish = () => {
      ghost.remove();
      bump(cartToggle);
      bump(document.querySelector("[data-part='cart-edge']"));
      bump(document.querySelector("[data-part='cart-dock']"));
    };
  }
  document.querySelectorAll(".product-card").forEach((card) => {
    card.addEventListener("click", (event) => {
      if (event.target.closest(copy.text.buttonLinkEaseBezier)) {
        return;
      }
      const page = card.dataset.page;
      if (page) {
        location.href = page;
      }
    });
  });
  function syncCartTip() {
    if (!cartToggle) {
      return;
    }
    cartToggle.setAttribute("data-tip", copy.text.cartLabel);
    cartToggle.setAttribute("data-tip-position", "bottom");
  }
  syncCartTip();
  window.addEventListener("resize", syncCartTip);
  cartToggle?.addEventListener("click", () => {
    if (cartPanel?.hidden) {
      openCart();
    } else {
      closeCart();
    }
  });
  const cartDock = document.querySelector("[data-part='cart-dock']");
  cartDock?.addEventListener("click", () => {
    if (cartPanel?.hidden) {
      openCart();
    } else {
      closeCart();
    }
  });
  if (cartDock) {
    cartDock.draggable = false;
    cartDock.addEventListener("dragstart", (event) => event.preventDefault());
    cartDock.addEventListener("dragover", (event) => {
      event.preventDefault();
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = "none";
      }
    });
    cartDock.addEventListener("drop", (event) => event.preventDefault());
  }
  cartClose?.addEventListener("click", closeCart);
  document.querySelector("[data-part='cart-backdrop']")?.addEventListener("click", closeCart);
  function normalizeCoupon(raw) {
    return (raw || "")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, COUPON_CODE_LENGTH);
  }
  function couponNote(row) {
    let note = row.nextElementSibling;
    if (!note || !note.classList.contains("coupon-status")) {
      note = document.createElement("p");
      note.className = "coupon-status";
      note.setAttribute("role", "status");
      row.after(note);
    }
    return note;
  }
  function showCouponStatus(state, text, onlyRow) {
    document.querySelectorAll('.field-action-row[data-field-action="coupon"]').forEach((row) => {
      if (onlyRow && row !== onlyRow) {
        return;
      }
      const note = couponNote(row);
      note.dataset.state = state;
      note.textContent = text;
    });
  }
  function applyCoupon(raw, source) {
    const value = normalizeCoupon(raw);
    if (source) {
      source.value = value;
    }
    const accepted = value === couponCodeValue;
    if (accepted) {
      appliedCoupon = couponCodeValue;
      document.querySelectorAll(".coupon-input").forEach((input) => {
        input.value = couponCodeValue;
        input.removeAttribute("data-shake");
      });
      writeSavedCoupon();
      showCouponStatus("ok", copy.text.couponAppliedMessage);
      syncSheetDeal();
      if (typeof renderCart === "function") {
        renderCart();
      }
      return;
    }
    if (source) {
      source.dataset.touched = "1";
      source.removeAttribute("data-shake");
      void source.offsetWidth;
      source.setAttribute("data-shake", "");
    }
    const row = source?.closest('.field-action-row[data-field-action="coupon"]') || null;
    showCouponStatus("no", copy.text.invalidCouponMessage, row);
    syncSheetDeal();
  }
  try {
    localStorage.removeItem(COUPON_KEY);
    localStorage.removeItem("atelie-cep");
  } catch {}
  document.querySelectorAll(".coupon-input").forEach((input) => {
    input.value = appliedCoupon;
    input.addEventListener("input", () => {
      const next = normalizeCoupon(input.value);
      if (input.value === next) {
        return;
      }
      const position = input.selectionStart;
      input.value = next;
      if (position != null) {
        input.setSelectionRange(position, position);
      }
    });
    input.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") {
        return;
      }
      event.preventDefault();
      applyCoupon(input.value, input);
    });
  });
  if (appliedCoupon) {
    showCouponStatus("ok", copy.text.couponAppliedMessage);
  }
  document.querySelectorAll(".coupon-input").forEach((input) => {
    input.addEventListener("input", () => {
      syncCouponButtons();
      const typed = normalizeCoupon(input.value);
      const row = input.closest('.field-action-row[data-field-action="coupon"]');
      if (input.dataset.touched === "1" && typed && typed !== couponCode()) {
        showCouponStatus("no", copy.text.invalidCouponMessage, row);
      } else {
        showCouponStatus("", "", row);
      }
    });
    input.addEventListener("blur", () => {
      const typed = normalizeCoupon(input.value);
      if (!typed || typed === couponCode()) {
        return;
      }
      input.dataset.touched = "1";
      const row = input.closest('.field-action-row[data-field-action="coupon"]');
      showCouponStatus("no", copy.text.invalidCouponMessage, row);
      input.removeAttribute("data-shake");
      void input.offsetWidth;
      input.setAttribute("data-shake", "");
    });
  });
  document.querySelectorAll(".button[data-slot='coupon']").forEach((button) => {
    button.addEventListener("click", () => {
      const field =
        button.parentElement?.querySelector(".coupon-input") ||
        button
          .closest('.field-action-row[data-field-action="coupon"]')
          ?.querySelector(".coupon-input");
      applyCoupon(field?.value || "", field);
    });
  });
  syncCouponButtons();
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") {
      return;
    }
    const toast = cartToast();
    if (toast && !toast.hidden && toast.hasAttribute("data-open")) {
      const undo = toast.querySelector("[data-part='cart-toast-undo']");
      if (undo && document.activeElement === undo) {
        return;
      }
      finishUndoWindow();
      event.preventDefault();
      return;
    }
    if (cartPanel && !cartPanel.hidden) {
      closeCart();
    }
  });
  cartList?.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    const row = button?.closest(".cart-item");
    if (!button || !row) {
      return;
    }
    const index = Number(row.dataset.index);
    const item = cart[index];
    if (!item) {
      return;
    }
    const packs = [
      SMALL_PACK_QUANTITY,
      MEDIUM_PACK_QUANTITY,
      LARGE_PACK_QUANTITY,
      BULK_PACK_QUANTITY,
    ];
    const packAt = packs.indexOf(packOf(item));
    if (button.dataset.action === "inc" && packAt < packs.length - 1) {
      item.units = String(packs[packAt + 1]);
      saveCart({ tickDirection: "up", tickIndex: index });
    } else if (button.dataset.action === "dec" && packAt > 0) {
      item.units = String(packs[packAt - 1]);
      saveCart({ tickDirection: "down", tickIndex: index });
    } else if (button.dataset.action === "remove" || button.dataset.action === "dec") {
      const removedItem = { ...item };
      const removeIndex = index;
      cart.splice(removeIndex, 1);
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
      rememberRemovedItem(removeIndex, removedItem);
      if (prefersReduce()) {
        saveCart();
        return;
      }
      const height = row.offsetHeight;
      row.style.boxSizing = "border-box";
      row.style.height = `${height}px`;
      row.style.overflow = "hidden";
      row.style.transition = copy.text.detailsTransitionCss;
      cartList.style.pointerEvents = "none";
      let hasSettled = false;
      const done = (transitionEvent) => {
        if (
          transitionEvent &&
          (transitionEvent.target !== row || transitionEvent.propertyName !== "height")
        ) {
          return;
        }
        if (hasSettled) {
          return;
        }
        hasSettled = true;
        cartList.style.pointerEvents = "";
        saveCart();
      };
      window.requestAnimationFrame(() => {
        row.setAttribute("data-leaving", "");
        row.style.height = "0px";
        row.style.marginBottom = "-12px";
        row.style.paddingTop = "0px";
        row.style.paddingBottom = "0px";
        row.style.opacity = "0";
        row.style.transform = "translateX(18px)";
        row.style.borderColor = "transparent";
      });
      row.addEventListener("transitionend", done);
      window.setTimeout(() => done(), COUPON_FEEDBACK_DELAY_IN_MILLISECONDS);
    }
  });
  cartSend?.addEventListener("click", (event) => {
    if (cartSend.getAttribute("aria-disabled") === "true") {
      event.preventDefault();
    }
  });
  if (cartClear && !cartClear.closest(".cart-clear-wrap")) {
    const host = cartClear.closest(".disabled-tooltip") ?? cartClear;
    const wrap = document.createElement("span");
    wrap.className = "cart-clear-wrap";
    host.before(wrap);
    wrap.appendChild(host);
  }
  syncProductPiecePrices();
  updateCartSendControl();
  renderCart();
  window.__atelieOrdersReady = true;
  refreshOrderLinks();
  const FREIGHT_BANDS = [
    {
      high: SAO_PAULO_HIGH_FREIGHT,
      low: SAO_PAULO_LOW_FREIGHT,
      max: SAO_PAULO_POSTAL_MAXIMUM,
      min: SAO_PAULO_POSTAL_MINIMUM,
      place: copy.text.shippingRegionSaoPaulo,
    },
    {
      high: RIO_HIGH_FREIGHT,
      low: RIO_LOW_FREIGHT,
      max: RIO_POSTAL_MAXIMUM,
      min: RIO_POSTAL_MINIMUM,
      place: copy.text.shippingRegionRioEspiritoSanto,
    },
    {
      high: MINAS_HIGH_FREIGHT,
      low: MINAS_LOW_FREIGHT,
      max: MINAS_POSTAL_MAXIMUM,
      min: MINAS_POSTAL_MINIMUM,
      place: copy.text.shippingRegionMinasGerais,
    },
    {
      high: BAHIA_HIGH_FREIGHT,
      low: BAHIA_LOW_FREIGHT,
      max: BAHIA_POSTAL_MAXIMUM,
      min: BAHIA_POSTAL_MINIMUM,
      place: copy.text.shippingRegionBahia,
    },
    {
      high: SERGIPE_HIGH_FREIGHT,
      low: SERGIPE_LOW_FREIGHT,
      max: SERGIPE_POSTAL_MAXIMUM,
      min: SERGIPE_POSTAL_MINIMUM,
      place: copy.text.shippingRegionSergipe,
    },
    {
      high: NORTHEAST_HIGH_FREIGHT,
      low: NORTHEAST_LOW_FREIGHT,
      max: NORTHEAST_POSTAL_MAXIMUM,
      min: NORTHEAST_POSTAL_MINIMUM,
      place: copy.text.shippingRegionNordesteCoastal,
    },
    {
      high: CEARA_HIGH_FREIGHT,
      low: CEARA_LOW_FREIGHT,
      max: CEARA_POSTAL_MAXIMUM,
      min: CEARA_POSTAL_MINIMUM,
      place: copy.text.shippingRegionNorthNortheast,
    },
    {
      high: CENTRAL_HIGH_FREIGHT,
      low: CENTRAL_LOW_FREIGHT,
      max: CENTRAL_POSTAL_MAXIMUM,
      min: CENTRAL_POSTAL_MINIMUM,
      place: copy.text.shippingRegionCenterWest,
    },
    {
      high: SOUTH_HIGH_FREIGHT,
      low: SOUTH_LOW_FREIGHT,
      max: SOUTH_POSTAL_MAXIMUM,
      min: SOUTH_POSTAL_MINIMUM,
      place: copy.text.shippingRegionParanaSantaCatarina,
    },
    {
      high: RIO_GRANDE_HIGH_FREIGHT,
      low: RIO_GRANDE_LOW_FREIGHT,
      max: RIO_GRANDE_POSTAL_MAXIMUM,
      min: RIO_GRANDE_POSTAL_MINIMUM,
      place: copy.text.shippingRegionRioGrandeDoSul,
    },
  ];
  function freightSentence(digits) {
    const cep = Number(digits);
    const band = FREIGHT_BANDS.find((item) => cep >= item.min && cep <= item.max);
    if (!band) {
      return "";
    }
    return (
      copy.text.shippingEstimateForPrefix +
      band.place +
      copy.text.shippingEstimateBetweenPrefix +
      band.low +
      copy.text.shippingEstimateAndPrefix +
      band.high +
      copy.text.shippingEstimateDisclaimerSuffix
    );
  }
  const CEP_KEY = "atelie-cep";
  function readSavedCep() {
    try {
      return sessionStorage.getItem(CEP_KEY) || "";
    } catch {
      return "";
    }
  }
  function writeSavedCep(value) {
    try {
      if (value) {
        sessionStorage.setItem(CEP_KEY, value);
      } else {
        sessionStorage.removeItem(CEP_KEY);
      }
    } catch {}
  }
  function showFreight(text, state) {
    _freightNote = "";
    const mark = state || "";
    const sameText = [...document.querySelectorAll(".freight-result")].every(
      (result) => result.textContent === text && result.dataset.state === mark,
    );
    if (sameText) {
      return;
    }
    document.querySelectorAll(".freight-result").forEach((result) => {
      result.textContent = text;
      if (mark) {
        result.dataset.state = mark;
      } else {
        result.removeAttribute("data-state");
      }
    });
    renderCart();
  }
  function applyCep(raw, source, announce) {
    const value = maskCep(raw || "");
    document.querySelectorAll(".freight input").forEach((input) => {
      if (input !== source) {
        input.value = value;
      }
    });
    if (source) {
      source.value = value;
    }
    writeSavedCep(value);
    const digits = value.replace(/\D/g, "");
    window.clearTimeout(freightTimer);
    if (!announce) {
      return;
    }
    document
      .querySelectorAll(".freight")
      .forEach((form) => form.setAttribute("data-calculating", ""));
    document.querySelectorAll(".freight-result").forEach((result) => {
      result.textContent = copy.text.calculatingShippingMessage;
    });
    document.querySelectorAll(".freight .button").forEach((button) => {
      setControlDisabled(button, false, copy.text.shippingStillCalculatingToast);
    });
    const started = Date.now();
    freightTimer = window.setTimeout(
      () => {
        document
          .querySelectorAll(".freight")
          .forEach((form) => form.removeAttribute("data-calculating"));
        if (digits.length === POSTAL_CODE_DIGIT_COUNT) {
          const text = freightSentence(digits);
          if (text) {
            showFreight(text);
          } else {
            if (source) {
              source.dataset.touched = "1";
            }
            showFreight(copy.text.unrecognizedZipCodeMessage, "no");
            shakeFreight(source);
          }
          syncFreightButtons();
          return;
        }
        if (digits) {
          if (source) {
            source.dataset.touched = "1";
          }
          showFreight(copy.text.enterEightDigitZipMessage, "no");
          shakeFreight(source);
        } else {
          showFreight("");
        }
        syncFreightButtons();
      },
      Math.max(
        FREIGHT_LOOKUP_FLOOR_IN_MILLISECONDS,
        FREIGHT_LOOKUP_FLOOR_IN_MILLISECONDS - (Date.now() - started),
      ),
    );
  }
  function shakeFreight(source) {
    document.querySelectorAll(".freight input").forEach((input) => {
      if (source && input !== source) {
        return;
      }
      input.removeAttribute("data-shake");
      void input.offsetWidth;
      input.setAttribute("data-shake", "");
    });
  }
  function syncCouponButtons() {
    document.querySelectorAll('.field-action-row[data-field-action="coupon"]').forEach((row) => {
      const input = row.querySelector(".coupon-input");
      const typed = (input?.value || "").trim();
      setControlDisabled(
        row.querySelector(".button[data-slot='coupon']"),
        typed === couponCode(),
        typed ? copy.text.couponDoesNotMatchToast : copy.text.enterCouponToApplyToast,
      );
    });
  }
  function syncFreightButtons() {
    document.querySelectorAll(".freight").forEach((form) => {
      const input = form.querySelector("input");
      const digits = (input?.value || "").replace(/\D/g, "");
      setControlDisabled(
        form.querySelector("button[type=submit]"),
        digits.length === POSTAL_CODE_DIGIT_COUNT && Boolean(freightSentence(digits)),
        digits.length === POSTAL_CODE_DIGIT_COUNT
          ? copy.text.zipNotRecognizedToast
          : copy.text.enterZipToCalculateToast,
      );
    });
  }
  function postalCodeFieldError(digits) {
    if (!digits) {
      return "";
    }
    if (digits.length < POSTAL_CODE_DIGIT_COUNT) {
      return copy.text.enterEightDigitZipMessage;
    }
    if (freightSentence(digits)) {
      return "";
    }
    return copy.text.unrecognizedZipCodeMessage;
  }
  document.querySelectorAll(".freight").forEach((form) => {
    const input = form.querySelector("input");
    input?.addEventListener("input", () => {
      applyCep(input.value, input, false);
      const digits = (input.value || "").replace(/\D/g, "");
      const error = postalCodeFieldError(digits);
      if (input.dataset.touched === "1" && error) {
        showFreight(error, "no");
      } else {
        showFreight("");
      }
      syncFreightButtons();
    });
    input?.addEventListener("blur", () => {
      const digits = (input.value || "").replace(/\D/g, "");
      const error = postalCodeFieldError(digits);
      if (!error) {
        return;
      }
      input.dataset.touched = "1";
      showFreight(error, "no");
      shakeFreight(input);
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const button = form.querySelector("button[type=submit]");
      if (button instanceof HTMLButtonElement && button.disabled) {
        return;
      }
      applyCep(input?.value || "", input, true);
    });
  });
  applyCep(readSavedCep(), null, false);
  syncFreightButtons();
  const siteMain = document.querySelector("main");
  const siteFooter = document.querySelector(".footer");
  if (siteMain && siteFooter && siteMain.contains(siteFooter)) {
    siteMain.after(siteFooter);
  }
  const toTop = document.querySelector("[data-part='to-top']");
  let isFooterShown = false;
  function lengthInRemFromPixels(pixels: number): string {
    const parsed = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const rootFont = Number.isFinite(parsed) && parsed > 0 ? parsed : SCROLL_END_TAIL_GAP_IN_PIXELS;
    return `${pixels / rootFont}rem`;
  }
  function syncFloatChromeHeight() {
    const nodes = [
      ...document.querySelectorAll(".float-navigation"),
      ...document.querySelectorAll(".whatsapp-float"),
      ...document.querySelectorAll("[data-part='to-top']"),
      ...document.querySelectorAll(".float-catalog-call-to-action"),
    ];
    let floatChrome = 0;
    for (const node of nodes) {
      const style = getComputedStyle(node);
      if (
        node.hidden ||
        style.display === "none" ||
        style.visibility === "hidden" ||
        node.getAttribute("aria-hidden") === "true"
      ) {
        continue;
      }
      const rect = node.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        floatChrome = Math.max(floatChrome, rect.height);
      }
    }
    const tail = (floatChrome || FLOAT_CHROME_FALLBACK_IN_PIXELS) + SCROLL_END_TAIL_GAP_IN_PIXELS;
    document.documentElement.style.setProperty(
      "--float-chrome-height",
      lengthInRemFromPixels(tail),
    );
  }
  function placeFloats() {
    const header = document.querySelector(".header");
    const footer = document.querySelector(".footer");
    const main = document.querySelector("main");
    const headerH = header ? header.offsetHeight : 0;
    document.documentElement.style.setProperty("--header-height", `${headerH}px`);
    if (!footer || !main) {
      document.documentElement.style.setProperty("--float-lift", "0rem");
      syncFloatChromeHeight();
      syncCartEdgeVisibility();
      return;
    }
    const footerH = footer.offsetHeight;
    main.style.bottom = "";
    syncFloatChromeHeight();
    let maxScroll = Math.max(0, main.scrollHeight - main.clientHeight);
    let distance = maxScroll - main.scrollTop;
    if (maxScroll <= FOOTER_REVEAL_DISTANCE_IN_PIXELS) {
      isFooterShown = true;
    } else if (!isFooterShown && distance <= FOOTER_REVEAL_DISTANCE_IN_PIXELS) {
      isFooterShown = true;
    } else if (isFooterShown && distance > footerH) {
      isFooterShown = false;
    }
    footer.toggleAttribute("data-in", isFooterShown);
    footer.style.transform = "";
    const lift = isFooterShown ? footerH : 0;
    document.documentElement.style.setProperty("--float-lift", lengthInRemFromPixels(lift));
    maxScroll = Math.max(0, main.scrollHeight - main.clientHeight);
    distance = maxScroll - main.scrollTop;
    if (distance <= FOOTER_REVEAL_DISTANCE_IN_PIXELS) {
      if (main.scrollTop < maxScroll) {
        main.scrollTop = maxScroll;
      }
      isFooterShown = true;
      footer.toggleAttribute("data-in", true);
      document.documentElement.style.setProperty("--float-lift", lengthInRemFromPixels(footerH));
    }
    main.toggleAttribute(
      "data-scroll-end",
      main.scrollTop >= maxScroll - SCROLL_END_SNAP_TOLERANCE_IN_PIXELS,
    );
    syncCartEdgeVisibility();
  }
  function syncToTop() {
    const scroller = document.querySelector("main");
    if (toTop) {
      toTop.hidden = !scroller || scroller.scrollTop <= BACK_TO_TOP_THRESHOLD_IN_PIXELS;
    }
    placeFloats();
  }
  document.querySelector("main")?.addEventListener("scroll", syncToTop, { passive: true });
  window.addEventListener("resize", placeFloats);
  toTop?.addEventListener("click", (event) => {
    event.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelector("main")?.scrollTo({ behavior: reduce ? "auto" : "smooth", top: 0 });
  });
  syncToTop();
  document.querySelectorAll("[data-order='whatsapp']").forEach((link) => {
    if (!link.getAttribute("href") || link.getAttribute("href") === "#") {
      link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(emptyOrder)}`;
    }
  });
  document.addEventListener("input", (event) => {
    const input = event.target.closest?.("[name=person-date]");
    if (!input) {
      return;
    }
    const digits = input.value.replace(/\D/g, "").slice(0, PARTY_DATE_DIGIT_COUNT);
    const parts = [
      digits.slice(0, DATE_PART_DIGIT_COUNT),
      digits.slice(DATE_PART_DIGIT_COUNT, MONTH_SLICE_END),
      digits.slice(MONTH_SLICE_END, PARTY_DATE_DIGIT_COUNT),
    ].filter((part) => part);
    input.value = parts.join("/");
  });
  document.querySelectorAll("[data-catalog-color-picker], .catalog-colors").forEach((group) => {
    const thumb =
      group.previousElementSibling instanceof HTMLElement &&
      group.previousElementSibling.classList.contains("product-thumb")
        ? group.previousElementSibling
        : group.closest(".product-thumb");
    const tint = thumb?.querySelector(".catalog-tint");
    if (!thumb || !tint) {
      return;
    }
    const swatches = group.querySelectorAll(".color-dot, .catalog-swatch");
    const paint = (swatch) => {
      const tintColor = swatch.dataset.tint || swatch.dataset.color || "transparent";
      tint.style.setProperty("--tint", tintColor);
      thumb.setAttribute("data-tinted", "");
      swatches.forEach((other) => {
        const on = other === swatch;
        other.toggleAttribute("data-active", on);
        other.setAttribute("aria-pressed", String(on));
      });
    };
    const clear = () => {
      thumb.removeAttribute("data-tinted");
      tint.style.removeProperty("--tint");
      swatches.forEach((swatch) => {
        swatch.removeAttribute("data-active");
        swatch.setAttribute("aria-pressed", "false");
      });
    };
    swatches.forEach((swatch) => {
      swatch.setAttribute("aria-pressed", "false");
      swatch.addEventListener("pointerenter", () => paint(swatch));
      swatch.addEventListener("focus", () => paint(swatch));
      swatch.addEventListener("click", () => paint(swatch));
    });
    group.addEventListener("pointerleave", clear);
    group.addEventListener("focusout", (event) => {
      if (!group.contains(event.relatedTarget)) {
        clear();
      }
    });
  });
  document.querySelectorAll("[data-carousel]").forEach((root) => {
    root.setAttribute("data-stack", "");
    const track = root.querySelector(".carousel-track");
    if (!track || track.dataset.looped === "1") {
      return;
    }
    const set = document.createElement("div");
    set.className = "carousel-set";
    while (track.firstChild) {
      set.appendChild(track.firstChild);
    }
    const loopedSet = set.cloneNode(true);
    loopedSet.setAttribute("aria-hidden", "true");
    track.append(set, loopedSet);
    track.dataset.looped = "1";
  });
  function chooseSheetSwatch(row, swatch, input) {
    if (!input) {
      return;
    }
    input.value = swatch.dataset.color || "";
    input.dataset.touched = "1";
    for (const other of row.querySelectorAll(".color-dot")) {
      const on = other === swatch;
      other.toggleAttribute("data-active", on);
      other.setAttribute("aria-pressed", String(on));
    }
    const picked = swatch.dataset.color || input.value;
    row.style.setProperty("--picked", picked);
    const custom = row.querySelector('input[type="color"]');
    const hexLabel = row.querySelector(".color-hex");
    if (custom) {
      custom.value = picked;
    }
    if (hexLabel) {
      hexLabel.textContent = picked.toUpperCase();
    }
    const form = row.closest("form");
    if (form) {
      syncProductPreviewColorVariables(form);
    }
    if (typeof scheduleProductArt === "function") {
      scheduleProductArt();
    }
  }
  document.querySelectorAll("[data-sheet-background]").forEach((row) => {
    const form = row.closest("form");
    const input = form?.querySelector("[name=person-background]");
    row.querySelectorAll(".color-dot").forEach((swatch) => {
      swatch.addEventListener("click", () => {
        chooseSheetSwatch(row, swatch, input);
      });
    });
  });
  function placePageTip() {
    if (!pageTipHost || pageTip.hidden) {
      return;
    }
    const rect = pageTipHost.getBoundingClientRect();
    if (rect.width < 1) {
      pageTip.hidden = true;
      return;
    }
    const tipHeight = pageTip.offsetHeight || TIP_FALLBACK_HEIGHT_IN_PIXELS;
    const spaceAbove = rect.top;
    const spaceBelow = window.innerHeight - rect.bottom;
    const tipPosition = pageTipHost.getAttribute("data-tip-position");
    let above = tipPosition !== "bottom";
    if (
      pageTipHost.dataset.part === "cart-close" ||
      pageTipHost.dataset.part === "cart-toggle" ||
      pageTipHost.classList.contains("cart-clear-wrap")
    ) {
      above = false;
    }
    if (above && spaceAbove < tipHeight + TIP_CLEARANCE_IN_PIXELS) {
      above = false;
    } else if (
      !above &&
      spaceBelow < tipHeight + TIP_CLEARANCE_IN_PIXELS &&
      spaceAbove >= tipHeight + TIP_CLEARANCE_IN_PIXELS
    ) {
      above = true;
    }
    const left =
      pageTipHost.dataset.part === "cart-dock" ||
      pageTipHost.getAttribute("data-tip-position") === "left";
    const right = pageTipHost.getAttribute("data-tip-position") === "right";
    let tipPositionName = "bottom";
    if (right) {
      tipPositionName = "right";
    } else if (left) {
      tipPositionName = "left";
    } else if (above) {
      tipPositionName = "";
    }
    pageTip.dataset.position = tipPositionName;
    if (right) {
      pageTip.style.left = `${rect.right + PAGE_TIP_GAP_IN_PIXELS}px`;
    } else if (left) {
      pageTip.style.left = `${rect.left - PAGE_TIP_GAP_IN_PIXELS}px`;
    } else {
      pageTip.style.left = `${rect.left + rect.width / CENTER_DIVISOR}px`;
    }
    if (right || left) {
      pageTip.style.top = `${rect.top + rect.height / CENTER_DIVISOR}px`;
    } else if (above) {
      pageTip.style.top = `${rect.top - PAGE_TIP_GAP_IN_PIXELS}px`;
    } else {
      pageTip.style.top = `${rect.bottom + PAGE_TIP_GAP_IN_PIXELS}px`;
    }
  }
  function showPageTip(host) {
    const text = host.getAttribute("data-tip");
    if (!text) {
      return;
    }
    if (pageTipHost === host && !pageTip.hidden) {
      placePageTip();
      return;
    }
    pageTipHost = host;
    pageTip.textContent = text;
    pageTip.hidden = false;
    placePageTip();
    showTipElement(pageTip);
  }
  document.addEventListener("pointerover", (event) => {
    const host = event.target.closest?.("[data-tip]");
    if (!host || host.closest(".item-actions")) {
      return;
    }
    showPageTip(host);
  });
  document.addEventListener("pointerout", (event) => {
    const host = event.target.closest?.("[data-tip]");
    if (!host || host !== pageTipHost) {
      return;
    }
    if (event.relatedTarget && host.contains(event.relatedTarget)) {
      return;
    }
    pageTipHost = null;
    hideTipElement(pageTip);
  });
  document.addEventListener("focusout", (event) => {
    const host = event.target.closest?.("[data-tip]");
    if (!host || host !== pageTipHost) {
      return;
    }
    pageTipHost = null;
    hideTipElement(pageTip);
  });
  window.addEventListener("scroll", placePageTip, {
    capture: true,
    passive: true,
  });
  document.querySelectorAll("[data-sheet-background]").forEach((row) => {
    row.setAttribute("data-picker", "");
    const input = row.querySelector('input[type="color"]');
    const hexLabel = row.querySelector(".color-hex");
    if (!input) {
      return;
    }
    const hidden =
      row.parentElement?.querySelector("[name=person-background]") ||
      row.closest("form")?.querySelector("[name=person-background]");
    input?.addEventListener("input", () => {
      const color = input.value;
      row.style.setProperty("--picked", color);
      if (hexLabel) {
        hexLabel.textContent = color.toUpperCase();
      }
      if (!hidden) {
        return;
      }
      hidden.value = color;
      hidden.dataset.touched = "1";
      row.querySelectorAll(".color-dot").forEach((swatch) => {
        swatch.removeAttribute("data-active");
        swatch.setAttribute("aria-pressed", "false");
      });
      if (typeof scheduleProductArt === "function") {
        scheduleProductArt();
      }
    });
  });
  document.querySelectorAll(".product-stage").forEach((stage) => {
    const pencil = document.createElement("button");
    pencil.type = "button";
    pencil.className = "art-pencil";
    pencil.hidden = true;
    pencil.setAttribute("aria-label", copy.text.writeOnArtLabel);
    pencil.textContent = "✎";
    const field = document.createElement("input");
    field.className = "art-write";
    field.hidden = true;
    field.maxLength = 80;
    field.setAttribute("aria-label", copy.text.artTextLabel);
    stage.append(pencil, field);
    stage.addEventListener("click", (event) => {
      if (event.target.closest(copy.text.interactiveElementsSelector)) {
        return;
      }
      pencil.hidden = false;
    });
    pencil.addEventListener("click", (event) => {
      event.stopPropagation();
      field.hidden = false;
      field.focus();
    });
    field.addEventListener("input", () => {
      const notes = stage.closest(".product-detail")?.querySelector("[name=person-notes]");
      if (!notes) {
        return;
      }
      notes.value = field.value;
      notes.dispatchEvent(new Event("input", { bubbles: true }));
    });
  });
  document.querySelectorAll("video").forEach((video) => {
    if (!(video instanceof HTMLVideoElement) || prefersReduce()) {
      return;
    }
    const playback = video.play();
    void playback.catch(() => null);
  });
}

let shopNavigation = null;

function bootShop() {
  shopNavigation?.abort();
  shopNavigation = new AbortController();
  const signal = shopNavigation.signal;
  const nativeAdd = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function addShopListener(type, listener, options) {
    const extra = typeof options === "boolean" ? { capture: options } : { ...options };
    if (!extra.signal) {
      extra.signal = signal;
    }
    return nativeAdd.call(this, type, listener, extra);
  };
  try {
    startShop();
  } finally {
    EventTarget.prototype.addEventListener = nativeAdd;
  }
}

document.addEventListener("astro:before-swap", () => {
  window.__atelieOrdersReady = false;
});
document.addEventListener("astro:page-load", () => {
  if (!window.__atelieOrdersReady) {
    bootShop();
  }
});
bootShop();

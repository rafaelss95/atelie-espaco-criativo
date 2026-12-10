import type { ProductRecord } from "#source/product-repository.ts";
import type { PromotionRule } from "#source/promotions.ts";
import {
  clearMovedTooltips,
  startDisabledTooltips,
  setControlDisabled,
} from "#scripts/disabled-reason.ts";
import { getCategoriesFromApi } from "#source/category-api-client.ts";
import { copy, formatCopyText } from "#source/copy.ts";
import { getCoupon } from "#source/coupon-repository.ts";
import { getFeedbacks } from "#source/feedback-repository.ts";
import { easyAssemblyDivision, formatMixDivision } from "#source/kit-piece-mix.ts";
import {
  mountPersonalizationLabelPlate,
  syncPersonalizationArtCopy,
} from "#source/personalization-preview-art.ts";
import { getProductFromApi, getProductsFromApi } from "#source/product-api-client.ts";
import {
  productPreviewImageSource,
  readProductAccentHex,
  readProductBackgroundHex,
  syncProductPreviewColorVariables,
} from "#source/product-preview-colors.ts";
import { parsePiecePriceAttribute } from "#source/product-pricing.ts";
import { getPromotionRulesFromApi, resolveProductPrice } from "#source/promotions.ts";
import { getShippingEstimate } from "#source/shipping-repository.ts";
import { store } from "#source/store.ts";

const ART_LABEL_VERTICAL_RATIO = 0.82;
const PRODUCT_GALLERY_MINIMUM_IMAGE_COUNT = 3;
const PRODUCT_GALLERY_TRANSITION_DURATION_IN_MILLISECONDS = 240;
const FEEDBACK_PREVIEW_MAX_LENGTH_IN_CHARACTERS = 60;
const FEEDBACK_CAROUSEL_MINIMUM_SET_COUNT = 2;
const INITIAL_FEEDBACK_COUNT = 3;
const ART_GALLERY_LABEL_X_IN_PIXELS = 280;
const ART_GALLERY_LABEL_Y_IN_PIXELS = 344;
const ART_FALLBACK_X_IN_PIXELS = 72;
const ART_FALLBACK_Y_IN_PIXELS = 120;
const ART_FONT_MINIMUM_IN_PIXELS = 8;
const ART_FONT_START_IN_PIXELS = 14;
const ART_NOTE_WIDTH_IN_PIXELS = 140;
const ART_VIEWBOX_FALLBACK_IN_PIXELS = 560;
const ART_VIEWBOX_HEIGHT_IN_PIXELS = 400;
const ART_LABEL_RECT_MAX_VIEWBOX_FRACTION = 0.75;
const BACK_TO_TOP_THRESHOLD_IN_PIXELS = 480;
const BLUE_CHANNEL_START = 4;
const BULK_PACK_QUANTITY = 100;
const CART_CLOSE_FALLBACK_IN_MILLISECONDS = 700;
const CART_ROW_STAGGER_IN_MILLISECONDS = 45;
const CART_ROW_STAGGER_LIMIT = 6;
const CENTER_DIVISOR = 2;
const CENTS_PER_REAL = 100;
const CENT_DIGIT_COUNT = 2;
const CHROMA_HALF_DIVISOR = 2;
const COLOR_CHANNEL_COUNT = 3;
const COLOR_CHANNEL_MAXIMUM = 255;
const COUPON_CODE_LENGTH = 24;
const COUPON_FEEDBACK_DELAY_IN_MILLISECONDS = 420;
const DATE_PART_DIGIT_COUNT = 2;
const FILTER_CARD_STAGGER_IN_MILLISECONDS = 55;
const FOOTER_REVEAL_DISTANCE_IN_PIXELS = 1;
const FOOTER_SCROLL_GAP_IN_PIXELS = 72;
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
const LIGHTNESS_DIVISOR = 2;
const LIGHTNESS_MIDPOINT = 0.5;
const LIGHTNESS_SCALE = 2;
const MAXIMUM_DAY = 31;
const MAXIMUM_ITEM_QUANTITY = 99;
const MAXIMUM_MONTH = 12;
const MEDIA_HAVE_METADATA = 1;
const MEDIUM_PACK_QUANTITY = 25;
const MONTH_SLICE_END = 4;
const PAGE_TIP_GAP_IN_PIXELS = 10;
const PALE_LIGHTNESS = 0.96;
const PALE_SATURATION = 0.12;
const PANEL_CLOSE_DELAY_IN_MILLISECONDS = 40;
const PANEL_CLOSE_DURATION_IN_MILLISECONDS = 220;
const PANEL_EXIT_DURATION_IN_MILLISECONDS = 140;
const PANEL_OPEN_DURATION_IN_MILLISECONDS = 280;
const EVENT_DATE_DIGIT_COUNT = 8;
const EVENT_DATE_TEXT_LIMIT = 10;
const PINK_HUE_WRAP_END_IN_DEGREES = 22;
const PINK_HUE_WRAP_START_IN_DEGREES = 300;
const POSTAL_CODE_DIGIT_COUNT = 8;
const POSTAL_CODE_PREFIX_LENGTH = 5;
const PERCENTAGE_BASE = 100;
const PROCESS_STEP_STAGGER_IN_MILLISECONDS = 140;
const PRODUCT_ART_DELAY_IN_MILLISECONDS = 30;
const QUANTITY_BUBBLE_INSET_IN_PIXELS = 58;
const REVEAL_STEP_DELAY_IN_MILLISECONDS = 90;
const REVEAL_STEP_DELAY_LIMIT_IN_MILLISECONDS = 450;
const REVEAL_VISIBILITY_RATIO = 0.12;
const ROSE_HUE_IN_DEGREES = 338;
const SCROLL_ANCHOR_GAP_IN_PIXELS = 16;
const SCROLL_SPY_MARKER_IN_PIXELS = 110;
const SCROLL_END_SLACK_IN_PIXELS = 8;
const SMALL_PACK_QUANTITY = 10;
const THEME_TRANSITION_DELAY_IN_MILLISECONDS = 520;
const TIP_CLEARANCE_IN_PIXELS = 16;
const TIP_FALLBACK_HEIGHT_IN_PIXELS = 28;
const TIP_FALLBACK_WIDTH_IN_PIXELS = 120;
const TIP_HIDE_DELAY_IN_MILLISECONDS = 160;
const WASH_SATURATION_FLOOR = 0.08;
const WASH_SATURATION_MAXIMUM = 0.7;
const WASH_SATURATION_MINIMUM = 0.2;
const YEAR_SLICE_END = 6;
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
  document.querySelector('link[data-part="font-stylesheet"]')?.setAttribute("media", "all");
  const cartPanels = [...document.querySelectorAll("[data-part='cart-panel']")];
  let appliedCoupon = "";
  let appliedCouponDiscountPercentage = 0;
  let isHeaderNavigationScrolling = false;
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
  const cartPanel = document.querySelector("[data-part='cart-panel']");
  const cartToggle = document.querySelector("[data-part='cart-toggle']");
  clearMovedTooltips();
  startDisabledTooltips();
  let isCartReady = false;
  const currentCatalogCategoryByProductId = {};
  const currentPiecePriceByProductId = {};
  let currentPromotionRules: readonly PromotionRule[] = [];
  const currentProductIdByRouteSlug = new Map();
  const currentProductPieceMixById = new Map();
  document.documentElement.style.setProperty(
    "--slate-placeholder",
    JSON.stringify(copy.text.writeOnBoardPrompt),
  );
  const WHATSAPP_NUMBER = store.whatsapp.number;
  const EMPTY_ORDER_TEXT = copy.text.quickOrderWhatsAppGreeting;
  const THEME_KEY = "atelie-theme";
  const themeToggle = document.querySelector("[data-part='theme-toggle']");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  function preferredTheme() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  async function hydrateFeedbacks() {
    const carousel = document.querySelector<HTMLElement>("[data-carousel='feedback']");
    const sets = carousel?.querySelectorAll<HTMLElement>(".carousel-set");
    const feedbacks = await getFeedbacks();
    if (
      !carousel ||
      !sets ||
      sets.length < FEEDBACK_CAROUSEL_MINIMUM_SET_COUNT ||
      feedbacks.length === 0
    ) {
      return;
    }
    const preview = feedbacks
      .filter((feedback) => feedback.text.length <= FEEDBACK_PREVIEW_MAX_LENGTH_IN_CHARACTERS)
      .slice(0, INITIAL_FEEDBACK_COUNT);
    const cards = preview.map((feedback) => {
      const card = document.createElement("article");
      card.className = "card";
      card.dataset.variant = "feedback";
      const stars = document.createElement("div");
      stars.className = "stars";
      stars.setAttribute(
        "aria-label",
        formatCopyText(copy.text.feedbackRatingAriaLabel, { rating: feedback.rating }),
      );
      stars.setAttribute("role", "img");
      stars.textContent = "★★★★★";
      const text = document.createElement("p");
      text.textContent = feedback.text;
      const meta = document.createElement("div");
      meta.className = "client-meta";
      meta.append(document.createTextNode(feedback.name));
      const detail = document.createElement("span");
      detail.textContent = formatCopyText(copy.text.feedbackDetailsTemplate, {
        place: `${feedback.city}/${feedback.countryDivision}`,
        product: feedback.productName,
        quantity: feedback.quantity,
      });
      meta.append(detail);
      card.append(stars, text, meta);
      return card;
    });
    sets[0]?.replaceChildren(...cards);
    sets[1]?.replaceChildren(...cards.map((card) => card.cloneNode(true)));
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
    const themeLabel = dark ? copy.text.switchToLightModeLabel : copy.text.switchToDarkModeLabel;
    themeToggle.setAttribute("aria-label", themeLabel);
    themeToggle.setAttribute("data-tip", themeLabel);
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
  if (heroMotion instanceof HTMLVideoElement) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      heroMotion.removeAttribute("autoplay");
      heroMotion.pause();
    } else {
      heroMotion.muted = true;
      heroMotion.defaultMuted = true;
      heroMotion.playsInline = true;
      const playHero = () => {
        const pending = heroMotion.play();
        if (pending && typeof pending.catch === "function") {
          pending.catch(() => {});
        }
      };
      if (heroMotion.readyState >= MEDIA_HAVE_METADATA) {
        playHero();
      } else {
        heroMotion.addEventListener("loadedmetadata", playHero, { once: true });
      }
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
  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Node) || menuToggle?.getAttribute("aria-expanded") !== "true") {
      return;
    }
    if (menuToggle?.contains(target) || siteNavigation?.contains(target)) {
      return;
    }
    setMenu(false);
  });
  const spyLinks = [...(siteNavigation?.querySelectorAll("a[data-scroll]") || [])];
  const spySections = spyLinks
    .map((link) => {
      const id = link.getAttribute("data-scroll");
      return id ? document.querySelector(`[data-part="${id}"]`) : null;
    })
    .filter(Boolean);
  function updateScrollSpy() {
    const marker = SCROLL_SPY_MARKER_IN_PIXELS;
    let current = null;
    spySections.forEach((section) => {
      const top = section.getBoundingClientRect().top;
      const currentTop = current?.getBoundingClientRect().top;
      if (top <= marker && (currentTop == null || top > currentTop)) {
        current = section;
      }
    });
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
  window.addEventListener("resize", updateScrollSpy, { passive: true });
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
    const scrollToLink = () => {
      isHeaderNavigationScrolling = true;
      scrollMainToPart(id, "smooth");
      window.requestAnimationFrame(updateScrollSpy);
    };
    if (cartPanel && !cartPanel.hidden) {
      closeCart(scrollToLink);
      return;
    }
    scrollToLink();
  });
  const revealElements = document.querySelectorAll("[data-animate]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STAGGER_SELECTOR = [
    ".section-head",
    ".product-card",
    ".about-copy",
    ".value-item",
    ".process-card",
    ".contact-copy",
    ".contact-form",
  ].join(",");
  const REVEAL_DIRECTION = {
    ".about-copy": "left",
    ".contact-copy": "left",
    ".contact-form": "right",
    ".process-card": "stack",
    ".product-card": "pop",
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
  const filterQueryParameter = "filtro";
  function applyFilter(category) {
    const filterChips = document.querySelectorAll("[data-filter]");
    filterChips.forEach((chip) => {
      const isMatch = chip.getAttribute("data-filter") === category;
      chip.toggleAttribute("data-active", isMatch);
      chip.setAttribute("aria-selected", String(isMatch));
    });
    const url = new URL(window.location.href);
    if (category === "todos") {
      url.searchParams.delete(filterQueryParameter);
    } else {
      url.searchParams.set(filterQueryParameter, category);
    }
    window.history.replaceState({}, "", url);
    let visibleIndex = 0;
    document.querySelectorAll(".product-card").forEach((card) => {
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
  document
    .querySelector("[data-filter='todos']")
    ?.addEventListener("click", () => applyFilter("todos"));
  async function hydrateCategories() {
    const categories = await getCategoriesFromApi();
    const template = document.querySelector<HTMLTemplateElement>(
      "[data-part='category-filter-template']",
    );
    const allFilter = document.querySelector<HTMLElement>("[data-filter='todos']");
    if (!template || !allFilter) {
      return;
    }
    document
      .querySelectorAll("[data-filter]:not([data-filter='todos'])")
      .forEach((filter) => filter.remove());
    const categoryFilters = document.createDocumentFragment();
    for (const category of categories) {
      const fragment = template.content.cloneNode(true) as DocumentFragment;
      const filter = fragment.querySelector<HTMLElement>("[data-filter]");
      const label = fragment.querySelector<HTMLElement>(".pill-label");
      if (!filter || !label) {
        continue;
      }
      filter.dataset.filter = category.id;
      filter.setAttribute("aria-label", category.label);
      label.textContent = category.label;
      filter.addEventListener("click", () => applyFilter(category.id));
      categoryFilters.append(fragment);
    }
    allFilter.after(categoryFilters);
    template.remove();
    const requested = new URL(window.location.href).searchParams.get(filterQueryParameter);
    applyFilter(
      requested && categories.some((category) => category.id === requested) ? requested : "todos",
    );
  }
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
    if (!document.querySelector(".products-grid")) {
      return;
    }
    const requested = new URL(window.location.href).searchParams.get(filterQueryParameter);
    const active = document.querySelector(`[data-filter="${requested || "todos"}"]`);
    applyFilter(active?.getAttribute("data-filter") || "todos");
  });
  openProductFromHash();
  document.querySelectorAll("[data-slot='share']").forEach((link) => {
    const target = link.dataset.share
      ? new URL(link.dataset.share, location.href).href
      : location.href;
    const text = formatCopyText(copy.text.shareKitGreetingTemplate, {
      url: target,
    });
    link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  });
  document.querySelectorAll("[data-slot='product-order']").forEach((link) => {
    const root = link.closest<HTMLElement>(".product-detail");
    if (!root) {
      return;
    }
    const updateOrderMessage = () => {
      link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(productOrderText(root))}`;
      refreshOrderLinks();
    };
    root.addEventListener("input", updateOrderMessage);
    root.addEventListener("change", updateOrderMessage);
    link.addEventListener("click", updateOrderMessage);
    updateOrderMessage();
  });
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
  const eventDateInput = document.querySelector("[data-part='event-date']");
  const eventDateHint = document.querySelector("[data-part='event-date-hint']");
  function maskEventDate(raw) {
    let digits = raw.replace(/\D/g, "").slice(0, EVENT_DATE_DIGIT_COUNT);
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
    return text.slice(0, EVENT_DATE_TEXT_LIMIT);
  }
  function eventDateMessage(value) {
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
  function syncEventDate(showMessage) {
    if (!eventDateInput) {
      return "";
    }
    const message = eventDateMessage(eventDateInput.value.trim());
    eventDateInput.setCustomValidity(message);
    if (eventDateHint) {
      eventDateHint.textContent = showMessage ? message : "";
    }
    return message;
  }
  eventDateInput?.addEventListener("input", () => {
    eventDateInput.value = maskEventDate(eventDateInput.value);
    syncEventDate(false);
  });
  eventDateInput?.addEventListener("blur", () => {
    syncEventDate(true);
  });
  function maskPostalCode(raw) {
    const digits = raw.replace(/\D/g, "").slice(0, POSTAL_CODE_DIGIT_COUNT);
    if (digits.length <= POSTAL_CODE_PREFIX_LENGTH) {
      return digits;
    }
    return `${digits.slice(0, POSTAL_CODE_PREFIX_LENGTH)}-${digits.slice(POSTAL_CODE_PREFIX_LENGTH)}`;
  }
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
    if (syncEventDate(true)) {
      eventDateInput?.reportValidity();
      eventDateInput?.focus();
      return;
    }
    const formData = new FormData(orderForm);
    const value = (name) => (formData.get(name) || "").toString().trim();
    const line = (label, text) =>
      formatCopyText(copy.text.whatsappFormLineTemplate, {
        label,
        value: text || copy.text.notProvidedLabel,
      });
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
      line(copy.text.eventDateFieldLabel, value("event-date")),
      line(copy.text.observationsLabel, value("observacoes")),
      line(copy.text.postalCodeLabel, value("postalCode")),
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
  if (cartPanel && cartPanel.parentElement !== document.documentElement) {
    document.documentElement.appendChild(cartPanel);
  }
  const cartList = document.querySelector("[data-part='cart-list']");
  const cartItemTemplate = document.querySelector("template[data-part='cart-item-template']");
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
  const cartCounts = [...document.querySelectorAll("[data-part='cart-count']")];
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
        .map((item) => {
          const page = typeof item.page === "string" ? item.page : "";
          return {
            color: typeof item.color === "string" ? item.color : "",
            eventDate: typeof item.eventDate === "string" ? item.eventDate : "",
            gender: typeof item.gender === "string" ? item.gender : "",
            image: typeof item.image === "string" ? item.image : "",
            imageAlt: typeof item.imageAlt === "string" ? item.imageAlt : "",
            name: String(item.name),
            notes: typeof item.notes === "string" ? item.notes : "",
            page,
            personAge: typeof item.personAge === "string" ? item.personAge : "",
            personName: typeof item.personName === "string" ? item.personName : "",
            price: item.price && item.price !== copy.text.madeToOrder ? String(item.price) : "",
            quantity: Math.min(MAXIMUM_ITEM_QUANTITY, Math.max(1, Number(item.quantity) || 1)),
            units: typeof item.units === "string" ? item.units : "",
          };
        });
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
  let couponLookupToken = 0;
  let couponStatusState = "";
  let couponStatusText = "";
  let freightStatusState = "";
  let freightStatusText = "";
  function writeSavedCoupon() {
    try {
      if (appliedCoupon) {
        sessionStorage.setItem(COUPON_KEY, appliedCoupon);
      } else {
        sessionStorage.removeItem(COUPON_KEY);
      }
    } catch {}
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
  function shippingProductsForCart() {
    const cartProducts = cart.flatMap((item) => {
      const productId = productIdFromCartItem(item);
      if (!productId) {
        return [];
      }
      return [
        {
          productId,
          quantity: packOf(item) * item.quantity,
        },
      ];
    });
    if (cartProducts.length > 0) {
      return cartProducts;
    }
    const productForm = document.querySelector(".product-personal");
    const routeSlug =
      location.pathname
        .split("/")
        .at(-1)
        ?.replace(/\.html$/u, "") || "";
    const productId = currentProductIdByRouteSlug.get(routeSlug);
    if (!productForm || !productId) {
      return [];
    }
    return [
      {
        productId,
        quantity: Number(
          productForm.querySelector("[name=person-units]:checked")?.value || SMALL_PACK_QUANTITY,
        ),
      },
    ];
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
    return formatCopyText(copy.text.currencyAmountTemplate, {
      amount: `${whole},${String(frac).padStart(CENT_DIGIT_COUNT, "0")}`,
    });
  }
  function productIdFromCartItem(item) {
    if (typeof item.productId === "string" && item.productId.length > 0) {
      return item.productId;
    }
    const href = item.page || "";
    const slugMatch = href.match(/\/produtos\/([^./]+)/u);
    if (!slugMatch) {
      return null;
    }
    return currentProductIdByRouteSlug.get(slugMatch[1]) || null;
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
    const baseFromCatalog = currentPiecePriceByProductId[productId];
    const base = baseFromCatalog ?? parseReais(item.price);
    const resolved = resolveProductPrice(
      {
        basePriceInReais: base,
        categoryId: currentCatalogCategoryByProductId[productId],
        productId,
      },
      currentPromotionRules,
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
        const wasElement = promoLine.querySelector("[data-strike]");
        const valueElement = promoLine.querySelector("[data-part='price']:not([data-strike])");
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
            unitText.textContent = formatCopyText(copy.text.perPiecePriceTemplate, {
              price: formatReais(piecePrice),
            });
          }
        }
      }
      const totalElement = offer.querySelector(".price-total-line");
      if (!totalElement) {
        return;
      }
      const total = formatReais(piecePrice * pieces);
      const labelElement = totalElement.querySelector(".price-total-label");
      const amountElement = totalElement.querySelector(".price-total-amount");
      if (!labelElement || !amountElement) {
        return;
      }
      if (variant === "catalog") {
        labelElement.textContent = formatCopyText(copy.text.totalForQuantityLabelTemplate, {
          pieces,
          total: "",
        });
        amountElement.textContent = total;
        return;
      }
      labelElement.textContent = formatCopyText(copy.text.totalPriceForQuantityTemplate, {
        pieceWord: pieceWord(pieces),
        pieces,
        total: "",
      });
      amountElement.textContent = total;
    });
  }
  function mixBreakdownLine(item) {
    const definition = currentProductPieceMixById.get(productIdFromCartItem(item));
    if (!definition) {
      return null;
    }
    const pieces = packOf(item);
    const division =
      "kind" in definition && definition.kind === "easy-assembly"
        ? easyAssemblyDivision(pieces, definition)
        : formatMixDivision(pieces, definition, copy.text.listJoinerComma, copy.text.listJoinerAnd);
    return `${pieces}${pieceWord(pieces)}: ${division}`;
  }
  function couponActive() {
    return appliedCoupon.length > 0 && appliedCouponDiscountPercentage > 0;
  }
  function couponDiscountLabel() {
    return formatCopyText(copy.text.couponDiscountPercentageTemplate, {
      percentage: appliedCouponDiscountPercentage,
    });
  }
  function payReais(value) {
    if (!value || !couponActive()) {
      return value;
    }
    return (
      Math.round(value * (PERCENTAGE_BASE - appliedCouponDiscountPercentage)) / PERCENTAGE_BASE
    );
  }
  function syncSheetDeal() {
    document.querySelectorAll(".product-price-slot").forEach((slot) => {
      const offer = slot.querySelector(".price-offer[data-piece-price]");
      const piecePrice = piecePriceFromOffer(offer);
      const form = slot.closest("form");
      const base = piecePrice
        ? piecePrice * selectedCatalogPieces(form)
        : parseReais(offer?.querySelector(".price-value")?.textContent);
      const deal = slot.querySelector(".coupon-deal");
      if (!offer || !deal) {
        return;
      }
      if (!couponActive() || !base) {
        deal.hidden = true;
        return;
      }
      deal.hidden = false;
      deal.querySelector(".price-strike").textContent = formatReais(base);
      deal.querySelector(".coupon-now").textContent = formatReais(payReais(base));
      deal.querySelector(".coupon-off").textContent = formatCopyText(
        copy.text.couponDiscountOfferTemplate,
        { discount: couponDiscountLabel() },
      );
    });
  }
  function cartMessage() {
    const lines = [copy.text.cartCheckoutWhatsAppGreeting];
    cart.forEach((item, index) => {
      lines.push("");
      lines.push(
        formatCopyText(copy.text.cartMessageItemTemplate, {
          index: index + 1,
          name: item.name,
        }),
      );
      if (item.personName) {
        lines.push(
          formatCopyText(copy.text.cartSummaryNameTemplate, {
            value: item.personName,
          }),
        );
      }
      if (item.personAge) {
        lines.push(
          formatCopyText(copy.text.cartSummaryAgeTemplate, {
            value: item.personAge,
          }),
        );
      }
      if (item.units) {
        lines.push(
          formatCopyText(copy.text.cartSummaryPieceCountTemplate, {
            value: item.units,
          }),
        );
      }
      const breakdown = mixBreakdownLine(item);
      if (breakdown) {
        lines.push(breakdown);
      }
      if (item.gender) {
        lines.push(
          formatCopyText(copy.text.cartMessageGenderTemplate, {
            value: item.gender,
          }),
        );
      }
      if (item.eventDate) {
        lines.push(
          formatCopyText(copy.text.cartMessageEventDateTemplate, {
            value: formatEventDate(item.eventDate),
          }),
        );
      }
      if (item.notes) {
        lines.push(copy.text.cartMessageWithObservations);
      }
      lines.push(
        formatCopyText(copy.text.cartMessageProductQuantityTemplate, {
          value: item.quantity,
        }),
      );
    });
    const couponCode = couponActive() ? appliedCoupon : readSavedCoupon();
    if (couponCode) {
      lines.push("");
      lines.push(
        formatCopyText(copy.text.cartMessageCouponTemplate, {
          code: couponCode,
        }),
      );
    }
    const postalCode = readSavedPostalCode();
    if (postalCode.replace(/\D/g, "").length === POSTAL_CODE_DIGIT_COUNT) {
      lines.push(
        formatCopyText(copy.text.cartSummaryPostalCodeTemplate, {
          value: postalCode,
        }),
      );
    }
    return lines.join("\n");
  }
  function productOrderText(root: HTMLElement) {
    const product = root.querySelector(".product-title")?.textContent.trim();
    const form = root.querySelector<HTMLFormElement>(".product-personal");
    if (!product || !form) {
      return copy.text.quickOrderWhatsAppGreeting;
    }
    const lines = [formatCopyText(copy.text.productOrderWhatsAppTemplate, { product })];
    const details: [string, string | undefined][] = [
      [
        copy.text.cartSummaryNameTemplate,
        form.querySelector<HTMLInputElement>("[name=person-name]")?.value.trim(),
      ],
      [
        copy.text.cartSummaryAgeTemplate,
        form.querySelector<HTMLInputElement>("[name=person-age]")?.value.trim(),
      ],
      [
        copy.text.cartMessageGenderTemplate,
        form.querySelector<HTMLInputElement>("[name=person-gender]:checked")?.value.trim(),
      ],
      [
        copy.text.cartMessageEventDateTemplate,
        form.querySelector<HTMLInputElement>("[name=event-date]")?.value.trim(),
      ],
      [
        copy.text.cartSummaryPieceCountTemplate,
        form.querySelector<HTMLInputElement>("[name=person-units]:checked")?.value.trim(),
      ],
    ];
    for (const [template, value] of details) {
      if (value) {
        lines.push(formatCopyText(template, { value }));
      }
    }
    const notes = form.querySelector<HTMLTextAreaElement>("[name=person-notes]")?.value.trim();
    if (notes) {
      lines.push(formatCopyText(copy.text.productOrderNotesTemplate, { value: notes }));
    }
    let couponCode = appliedCoupon || readSavedCoupon();
    if (!couponCode && root.querySelector('.coupon-status[data-state="ok"]')) {
      couponCode = root.querySelector<HTMLInputElement>(".coupon-input")?.value || "";
    }
    if (couponCode) {
      lines.push("");
      lines.push(
        formatCopyText(copy.text.cartMessageCouponTemplate, {
          code: couponCode,
        }),
      );
    }
    const freightResult = root.querySelector('.freight-result[data-state="ok"]');
    const postalCode =
      readSavedPostalCode() ||
      (freightResult ? root.querySelector<HTMLInputElement>(".freight input")?.value || "" : "");
    if (postalCode.replace(/\D/g, "").length === POSTAL_CODE_DIGIT_COUNT) {
      lines.push(
        formatCopyText(copy.text.cartSummaryPostalCodeTemplate, {
          value: postalCode,
        }),
      );
    }
    lines.push("");
    lines.push(
      formatCopyText(copy.text.productOrderLinkTemplate, {
        url: location.href,
      }),
    );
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
    cartSend.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(cartMessage())}`;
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
  function applyCartLinePricing(prices, money) {
    const line = prices.querySelector(".cart-line");
    if (!line) {
      return;
    }
    const couponApplies = couponActive();
    line.textContent = formatReais(money);
    line.toggleAttribute("data-strike", couponApplies);
    let pay = prices.querySelector(".cart-pay");
    if (couponApplies) {
      if (!pay) {
        const template = document.querySelector('[data-part="cart-pay-template"]');
        pay =
          template instanceof HTMLTemplateElement
            ? template.content.firstElementChild.cloneNode(true)
            : null;
      }
      if (pay) {
        prices.append(pay);
      }
      if (pay) {
        pay.textContent = formatReais(payReais(money));
      }
      return;
    }
    pay?.remove();
    line.textContent = formatReais(money);
  }
  function paintCartTotalValues(box, kitsTotal) {
    const showStrike = couponActive() && kitsTotal;
    if (showStrike) {
      const template = document.querySelector('[data-part="cart-total-price-template"]');
      if (template instanceof HTMLTemplateElement) {
        box.replaceChildren(template.content.cloneNode(true));
      }
      const strike = box.querySelector(".cart-line");
      const totalValue = box.querySelector(".cart-pay");
      if (strike) {
        strike.setAttribute("data-strike", "");
        strike.textContent = formatReais(kitsTotal);
      }
      if (totalValue) {
        totalValue.textContent = formatReais(couponActive() ? payReais(kitsTotal) : kitsTotal);
      }
      return;
    }
    const template = document.querySelector('[data-part="cart-pay-template"]');
    if (template instanceof HTMLTemplateElement) {
      box.replaceChildren(template.content.cloneNode(true));
    }
    const totalValue = box.querySelector(".cart-pay");
    if (totalValue) {
      totalValue.textContent = formatReais(kitsTotal);
    }
  }
  function renderCart(flags) {
    if (!cartToggle || !cartList || cartCounts.length === 0 || !cartSend) {
      return;
    }
    const total = cartTotal();
    const changed = lastCartTotal != null && lastCartTotal !== total;
    cartCounts.forEach((count) => {
      count.textContent = String(total);
      count.hidden = total === 0;
    });
    if (changed) {
      if (prefersReduce()) {
        cartToggle.removeAttribute("data-bump");
        cartCounts.forEach((count) => count.removeAttribute("data-bump"));
      } else {
        bump(cartToggle);
        bump(document.querySelector("[data-part='cart-edge']"));
      }
    }
    lastCartTotal = total;
    cartToggle.setAttribute(
      "aria-label",
      total
        ? formatCopyText(copy.text.openCartWithCountAriaLabelTemplate, {
            count: total,
            kitWord: total === 1 ? copy.text.cartKitSingular : copy.text.cartKitPlural,
          })
        : copy.text.openCartAriaLabel,
    );
    cartList.replaceChildren();
    cart.forEach((item, index) => {
      const templateItem = cartItemTemplate?.content.firstElementChild?.cloneNode(true);
      if (!(templateItem instanceof HTMLLIElement)) {
        return;
      }
      const row = templateItem;
      if (flags && flags.enterIndex === index && !prefersReduce()) {
        row.setAttribute("data-in", "");
      }
      if (flags && flags.tickIndex === index && !prefersReduce()) {
        row.setAttribute("data-tick", "");
      }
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
        const href = item.page;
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
      if (!unit || !(prices instanceof HTMLElement)) {
        if (prices instanceof HTMLElement) {
          prices.hidden = true;
        }
      } else {
        prices.hidden = false;
        const unitElement = prices.querySelector(".cart-unit");
        if (unitElement) {
          unitElement.textContent = formatCopyText(copy.text.perPiecePriceTemplate, {
            price: formatReais(unit),
          });
        }
        applyCartLinePricing(prices, money);
      }
      const person = [item.personName, item.personAge, item.gender]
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
    const foot = document.querySelector(".cart-foot");
    if (foot) {
      const totalElement = foot.querySelector(".cart-total");
      if (!(totalElement instanceof HTMLElement)) {
        return;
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
        paintCartTotalValues(box, kitsTotal);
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
    } else {
      const productDetail = document.querySelector<HTMLElement>(".product-detail");
      if (productDetail) {
        bits.push(productOrderText(productDetail));
      }
    }
    return bits.join("\n\n");
  }
  function refreshOrderLinks() {
    const text = orderText();
    document.querySelectorAll("[data-slot='product-order']").forEach((link) => {
      const root = link.closest<HTMLElement>(".product-detail");
      if (root) {
        link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(productOrderText(root))}`;
      }
    });
    document.querySelectorAll("[data-order='whatsapp']").forEach((link) => {
      link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text || EMPTY_ORDER_TEXT)}`;
      link.removeAttribute("aria-disabled");
    });
  }
  function syncClearTip() {
    setControlDisabled(cartClear, cart.length > 0, copy.text.nothingToEmptyCartToast);
  }
  cartClear?.addEventListener("click", () => {
    if (!cart.length) {
      return;
    }
    cart = [];
    saveCart();
  });
  function samePersonal(item, person) {
    return (
      (item.personName || "") === (person.name || "") &&
      (item.personAge || "") === (person.age || "") &&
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
        page: currentProductPath(),
        personAge: person.age || "",
        personName: person.name || "",
        price: price && price !== copy.text.madeToOrder ? price : "",
        productId: document.querySelector(".product-detail")?.dataset.productId || "",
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
  const cartEdge = document.querySelector("[data-part='cart-edge']");
  if (!(cartEdge instanceof HTMLButtonElement)) {
    return;
  }
  cartEdge.addEventListener("click", (event) => {
    hidePageTip();
    event.preventDefault();
    event.stopPropagation();
    if (cartPanel && !cartPanel.hidden && cartPanel.hasAttribute("data-open")) {
      closeCart();
    } else {
      openCart();
    }
  });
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
  function hidePageTip() {
    pageTipHost = null;
    hideTipElement(pageTip);
  }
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
        row.addEventListener("animationend", () => row.removeAttribute("data-in"), { once: true });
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
    syncCheckoutFieldMirrors();
    cartEdge.dataset.tip = copy.text.cartLabel;
    cartEdge.setAttribute("aria-label", copy.text.cartLabel);
    setPageScroll(false);
    cartToggle?.focus({ preventScroll: true });
  }
  function closeCart(afterClose = () => {}) {
    if (!cartPanel || cartPanel.hidden) {
      afterClose();
      return;
    }
    const token = cartCloseToken + 1;
    cartCloseToken = token;
    if (prefersReduce()) {
      finishClose();
      afterClose();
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
      afterClose();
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
    currentPromotionRules = promotionRules;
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
          currentPromotionRules,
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
  async function hydrateCatalogProducts() {
    const [products, promotionRules] = await Promise.all([
      getProductsFromApi(),
      getPromotionRulesFromApi(),
    ]);
    currentPromotionRules = promotionRules;
    if (!products) {
      return;
    }
    products.forEach((product) => {
      currentProductIdByRouteSlug.set(product.routeSlug, product.id);
      currentProductPieceMixById.set(product.id, product.pieceMix);
      currentCatalogCategoryByProductId[product.id] = product.categoryId;
      currentPiecePriceByProductId[product.id] = product.piecePriceInReais;
    });
    const highlights = [
      ...document.querySelectorAll<HTMLAnchorElement>("[data-product-highlight]"),
    ];
    const featuredProducts = products.filter((product) => product.isFeatured);
    highlights.forEach((highlight, index) => {
      const product = featuredProducts[index];
      const image = product?.images[0];
      const element = highlight.querySelector("img");
      const title = highlight.querySelector("b");
      if (!product || !image || !element || !title) {
        highlight.hidden = true;
        return;
      }
      highlight.href = product.pagePath;
      highlight.hidden = false;
      element.src = assetPath(image.src);
      element.alt = image.alt;
      title.textContent = product.title;
      highlight.dataset.category = product.categoryId;
    });
    highlights.slice(featuredProducts.length).forEach((highlight) => {
      highlight.hidden = true;
    });
    const grid = document.querySelector<HTMLElement>("[data-part='products-grid']");
    const template = document.querySelector<HTMLTemplateElement>(
      "[data-part='product-card-template']",
    );
    if (!grid || !template?.content.firstElementChild) {
      return;
    }
    grid.replaceChildren();
    for (const product of products) {
      const card = template.content.firstElementChild.cloneNode(true) as HTMLElement;
      const firstImage = product.images[0];
      if (!firstImage) {
        continue;
      }
      card.dataset.category = product.categoryId;
      card.dataset.page = product.pagePath;
      card.dataset.part = product.id.replace(/[A-Z]/gu, (letter) => `-${letter.toLowerCase()}`);
      let theme = "kit";
      switch (product.categoryId) {
        case "aniversario": {
          break;
        }
        case "batizado": {
          theme = "baptism";
          break;
        }
        case "cha-revelacao": {
          theme = "gender-reveal";
          break;
        }
        case "kit-montagem":
        case "lembrancinhas": {
          break;
        }
      }
      const thumb = card.querySelector<HTMLElement>("[data-part='product-thumb']");
      if (thumb) {
        thumb.dataset.theme = theme;
      }
      const image = card.querySelector<HTMLImageElement>(".product-art");
      if (image) {
        image.src = assetPath(firstImage.src);
        image.alt = firstImage.alt;
        image.hidden = false;
      }
      const link = card.querySelector<HTMLAnchorElement>("[data-part='product-link']");
      if (link) {
        link.href = product.pagePath;
        link.textContent = product.title;
      }
      const orderLink = card.querySelector<HTMLAnchorElement>("[data-part='product-order']");
      if (orderLink) {
        orderLink.href = product.pagePath;
        orderLink.textContent = copy.text.chooseKitButton;
      }
      card.querySelector<HTMLElement>("[data-part='product-description']")!.textContent =
        product.description;
      card.querySelector<HTMLElement>("[data-part='product-includes']")!.textContent =
        product.includes;
      card.querySelector<HTMLElement>("[data-part='product-finishing']")!.textContent =
        product.finishing;
      card.querySelector<HTMLElement>("[data-part='product-differential']")!.textContent =
        product.differential;
      const offer = card.querySelector<HTMLElement>(".price-offer");
      if (offer) {
        offer.dataset.productId = product.id;
        offer.dataset.basePiecePrice = String(product.piecePriceInReais);
        currentCatalogCategoryByProductId[product.id] = product.categoryId;
        currentPiecePriceByProductId[product.id] = product.piecePriceInReais;
        const resolved = resolveProductPrice(
          {
            basePriceInReais: product.piecePriceInReais,
            categoryId: product.categoryId,
            productId: product.id,
          },
          currentPromotionRules,
        );
        offer.dataset.piecePrice = String(resolved.finalPriceInReais);
        const price = card.querySelector<HTMLElement>("[data-part='product-price']");
        const totalLabel = card.querySelector<HTMLElement>("[data-part='product-total-label']");
        const total = card.querySelector<HTMLElement>("[data-part='product-total']");
        if (price && totalLabel && total) {
          price.textContent = formatCopyText(copy.text.perPiecePriceTemplate, {
            price: formatReais(resolved.finalPriceInReais),
          });
          totalLabel.textContent = formatCopyText(copy.text.totalForQuantityLabelTemplate, {
            pieces: SMALL_PACK_QUANTITY,
            total: "",
          });
          total.textContent = formatReais(resolved.finalPriceInReais * SMALL_PACK_QUANTITY);
        }
      }
      grid.append(card);
    }
    const allFilterLabel = document.querySelector<HTMLElement>("[data-filter='todos'] .pill-label");
    if (allFilterLabel) {
      allFilterLabel.textContent = formatCopyText(copy.text.allFilterLabelWithCount, {
        count: products.length,
      });
    }
    syncProductPiecePrices();
    const requested = new URL(window.location.href).searchParams.get(filterQueryParameter);
    const active = document.querySelector(`[data-filter="${requested || "todos"}"]`);
    applyFilter(active?.getAttribute("data-filter") || "todos");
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
  document.querySelectorAll(".product-personal").forEach((form) => {
    form.querySelector("[name=person-name]")?.addEventListener("input", scheduleProductArt);
    form.querySelector("[name=person-age]")?.addEventListener("input", scheduleProductArt);
    form.querySelector("[name=person-notes]")?.addEventListener("input", scheduleProductArt);
    form.querySelectorAll("[name=person-units]").forEach((radio) => {
      radio.addEventListener("change", () => {
        syncProductPiecePrices();
        syncSheetDeal();
        scheduleProductArt();
      });
    });
    scheduleProductArt();
  });
  document.querySelectorAll(".product-stage").forEach(initializeProductImageGallery);
  document.querySelectorAll<HTMLElement>(".product-stage").forEach((stage) => {
    void hydrateProductGallery(stage);
  });
  void hydrateCatalogProducts();
  void hydrateCategories();
  void hydrateFeedbacks();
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
      const image =
        root?.querySelector(".product-art-live") ||
        root?.querySelector(".product-art, .product-photo");
      const form = root?.querySelector(".product-personal");
      const person = {
        age: form?.querySelector("[name=person-age]")?.value.trim() || "",
        color: form?.querySelector("[name=person-color]")?.value.trim() || "",
        date: form?.querySelector("[name=event-date]")?.value.trim() || "",
        gender: form?.querySelector("[name=person-gender]:checked")?.value.trim() || "",
        name: form?.querySelector("[name=person-name]")?.value.trim() || "",
        notes: form?.querySelector("[name=person-notes]")?.value.trim() || "",
        units: form?.querySelector("[name=person-units]:checked")?.value.trim() || "",
      };
      if (!name) {
        return;
      }
      addKit(name, price, cartImageSource(image), image?.alt || name, person);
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
  cartToggle?.addEventListener("click", () => {
    hidePageTip();
    if (cartPanel?.hidden) {
      openCart();
    } else {
      closeCart();
    }
  });
  cartClose?.addEventListener("click", () => {
    hidePageTip();
    closeCart();
  });
  document
    .querySelector("[data-part='cart-backdrop']")
    ?.addEventListener("click", () => closeCart());
  document.querySelector(".header")?.addEventListener("click", (event) => {
    const target = event.target;
    if (
      !(target instanceof Element) ||
      cartToggle?.contains(target) ||
      target.closest("[data-scroll]")
    ) {
      return;
    }
    closeCart();
  });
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
    note.hidden = false;
    return note;
  }
  function checkoutTargets(selector) {
    const elements = [...document.querySelectorAll(selector)];
    if (cartPanel && !cartPanel.hidden) {
      return elements.filter((element) => cartPanel.contains(element));
    }
    return elements;
  }
  function syncCheckoutFieldMirrors() {
    document.querySelectorAll(".coupon-input").forEach((input) => {
      input.value = appliedCoupon;
    });
    document.querySelectorAll('.field-action-row[data-field-action="coupon"]').forEach((row) => {
      const note = couponNote(row);
      note.textContent = couponStatusText;
      if (couponStatusState) {
        note.dataset.state = couponStatusState;
      } else {
        note.removeAttribute("data-state");
      }
    });
    document.querySelectorAll(".freight input").forEach((input) => {
      input.value = readSavedPostalCode();
    });
    document.querySelectorAll(".freight-result").forEach((result) => {
      result.textContent = freightStatusText;
      if (freightStatusState) {
        result.dataset.state = freightStatusState;
      } else {
        result.removeAttribute("data-state");
      }
    });
    document.querySelectorAll(".freight").forEach((form) => {
      form.removeAttribute("data-calculating");
    });
    document.querySelectorAll(".coupon-input, .freight input").forEach((input) => {
      input.removeAttribute("data-shake");
      input.removeAttribute("data-touched");
    });
    syncCouponButtons();
    syncFreightButtons();
  }
  function showCouponStatus(state, text, onlyRow) {
    couponStatusState = state;
    couponStatusText = text;
    checkoutTargets('.field-action-row[data-field-action="coupon"]').forEach((row) => {
      if (onlyRow && row !== onlyRow) {
        return;
      }
      const note = couponNote(row);
      note.dataset.state = state;
      note.textContent = text;
    });
    refreshOrderLinks();
  }
  async function applyCoupon(raw, source) {
    const value = normalizeCoupon(raw);
    if (source) {
      source.value = value;
    }
    const lookupToken = ++couponLookupToken;
    appliedCoupon = "";
    appliedCouponDiscountPercentage = 0;
    writeSavedCoupon();
    refreshOrderLinks();
    syncSheetDeal();
    if (typeof renderCart === "function") {
      renderCart();
    }
    const row = source?.closest('.field-action-row[data-field-action="coupon"]') || null;
    showCouponStatus("loading", copy.text.applyingCouponMessage, row);
    const coupon = value ? await getCoupon(value) : null;
    if (lookupToken !== couponLookupToken) {
      return;
    }
    if (coupon) {
      appliedCoupon = coupon.code;
      appliedCouponDiscountPercentage = coupon.discountPercentage;
      checkoutTargets(".coupon-input").forEach((input) => {
        input.value = coupon.code;
        input.removeAttribute("data-shake");
      });
      writeSavedCoupon();
      showCouponStatus(
        "ok",
        formatCopyText(copy.text.couponAppliedMessageTemplate, {
          discount: couponDiscountLabel(),
        }),
      );
      syncSheetDeal();
      if (typeof renderCart === "function") {
        renderCart();
      }
      refreshOrderLinks();
      return;
    }
    if (source) {
      source.dataset.touched = "1";
      source.removeAttribute("data-shake");
      void source.offsetWidth;
      source.setAttribute("data-shake", "");
    }
    showCouponStatus("no", copy.text.invalidCouponMessage, row);
    syncSheetDeal();
  }
  async function restoreCoupon() {
    const lookupToken = ++couponLookupToken;
    const savedCoupon = readSavedCoupon();
    const coupon = savedCoupon ? await getCoupon(savedCoupon) : null;
    if (lookupToken !== couponLookupToken) {
      return;
    }
    if (!coupon || savedCoupon !== coupon.code) {
      writeSavedCoupon();
      return;
    }
    appliedCoupon = coupon.code;
    appliedCouponDiscountPercentage = coupon.discountPercentage;
    checkoutTargets(".coupon-input").forEach((input) => {
      input.value = coupon.code;
    });
    showCouponStatus(
      "ok",
      formatCopyText(copy.text.couponAppliedMessageTemplate, {
        discount: couponDiscountLabel(),
      }),
    );
    syncSheetDeal();
    renderCart();
    refreshOrderLinks();
  }
  try {
    localStorage.removeItem(COUPON_KEY);
    localStorage.removeItem("atelie-cep");
  } catch {}
  document.querySelectorAll(".coupon-input").forEach((input) => {
    input.value = appliedCoupon;
    input.addEventListener("input", () => {
      couponLookupToken += 1;
      const row = input.closest('.field-action-row[data-field-action="coupon"]');
      const status = row?.nextElementSibling;
      couponStatusState = "";
      couponStatusText = "";
      if (status instanceof HTMLElement && status.classList.contains("coupon-status")) {
        status.textContent = "";
        status.removeAttribute("data-state");
      }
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
  void restoreCoupon();
  document.querySelectorAll(".coupon-input").forEach((input) => {
    input.addEventListener("input", () => {
      syncCouponButtons();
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
      cart.splice(index, 1);
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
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
  function freightSentence(estimate) {
    return formatCopyText(copy.text.shippingEstimateTemplate, {
      high: formatReais(estimate.highInReais),
      low: formatReais(estimate.lowInReais),
      place: estimate.region,
    });
  }
  const POSTAL_CODE_STORAGE_KEY = "atelie-cep";
  const FREIGHT_ESTIMATE_STORAGE_KEY = "atelie-freight-estimate";
  function readSavedPostalCode() {
    try {
      return sessionStorage.getItem(POSTAL_CODE_STORAGE_KEY) || "";
    } catch {
      return "";
    }
  }
  function writeSavedPostalCode(value) {
    try {
      if (value) {
        sessionStorage.setItem(POSTAL_CODE_STORAGE_KEY, value);
      } else {
        sessionStorage.removeItem(POSTAL_CODE_STORAGE_KEY);
      }
    } catch {}
  }
  function readSavedFreightEstimate(postalCode) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(FREIGHT_ESTIMATE_STORAGE_KEY) || "null");
      if (
        saved &&
        typeof saved.postalCode === "string" &&
        saved.postalCode === postalCode &&
        typeof saved.text === "string"
      ) {
        return saved.text;
      }
    } catch {}
    return "";
  }
  function writeSavedFreightEstimate(postalCode, text) {
    try {
      sessionStorage.setItem(FREIGHT_ESTIMATE_STORAGE_KEY, JSON.stringify({ postalCode, text }));
    } catch {}
  }
  function clearSavedFreightEstimate() {
    try {
      sessionStorage.removeItem(FREIGHT_ESTIMATE_STORAGE_KEY);
    } catch {}
  }
  function showFreight(text, state) {
    _freightNote = "";
    const mark = state || "";
    const results = checkoutTargets(".freight-result");
    const sameText = results.every(
      (result) => result.textContent === text && result.dataset.state === mark,
    );
    if (sameText) {
      return;
    }
    freightStatusText = text;
    freightStatusState = mark;
    results.forEach((result) => {
      result.textContent = text;
      if (mark) {
        result.dataset.state = mark;
      } else {
        result.removeAttribute("data-state");
      }
    });
    refreshOrderLinks();
    renderCart();
  }
  function applyPostalCode(raw, source, announce) {
    const value = maskPostalCode(raw || "");
    if (value !== readSavedPostalCode()) {
      clearSavedFreightEstimate();
      freightStatusState = "";
      freightStatusText = "";
      showFreight("", "");
    }
    checkoutTargets(".freight input").forEach((input) => {
      if (input !== source) {
        input.value = value;
      }
    });
    if (source) {
      source.value = value;
    }
    writeSavedPostalCode(value);
    refreshOrderLinks();
    const digits = value.replace(/\D/g, "");
    window.clearTimeout(freightTimer);
    if (!announce) {
      return;
    }
    if (digits.length !== POSTAL_CODE_DIGIT_COUNT) {
      if (source) {
        source.dataset.touched = "1";
      }
      showFreight(copy.text.enterEightDigitPostalCodeMessage, "no");
      shakeFreight(source);
      syncFreightButtons();
      return;
    }
    checkoutTargets(".freight").forEach((form) => form.setAttribute("data-calculating", ""));
    freightStatusState = "loading";
    freightStatusText = copy.text.calculatingShippingMessage;
    checkoutTargets(".freight-result").forEach((result) => {
      result.textContent = copy.text.calculatingShippingMessage;
      result.dataset.state = "loading";
    });
    checkoutTargets(".freight .button").forEach((button) => {
      setControlDisabled(button, true, copy.text.shippingStillCalculatingToast);
    });
    const started = Date.now();
    const estimateRequest = getShippingEstimate({
      destinationPostalCode: digits,
      products: shippingProductsForCart(),
    });
    freightTimer = window.setTimeout(
      async () => {
        checkoutTargets(".freight").forEach((form) => form.removeAttribute("data-calculating"));
        const estimate = await estimateRequest;
        if (estimate) {
          const result = freightSentence(estimate);
          writeSavedFreightEstimate(digits, result);
          showFreight(result, "ok");
        } else {
          clearSavedFreightEstimate();
          if (source) {
            source.dataset.touched = "1";
          }
          showFreight(copy.text.unrecognizedPostalCodeMessage, "no");
          shakeFreight(source);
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
    checkoutTargets(".freight input").forEach((input) => {
      if (source && input !== source) {
        return;
      }
      input.removeAttribute("data-shake");
      void input.offsetWidth;
      input.setAttribute("data-shake", "");
    });
  }
  function syncCouponButtons() {
    checkoutTargets('.field-action-row[data-field-action="coupon"]').forEach((row) => {
      const input = row.querySelector(".coupon-input");
      const typed = (input?.value || "").trim();
      setControlDisabled(
        row.querySelector(".button[data-slot='coupon']"),
        true,
        typed ? copy.text.couponDoesNotMatchToast : copy.text.enterCouponToApplyToast,
      );
    });
  }
  function syncFreightButtons() {
    checkoutTargets(".freight").forEach((form) => {
      const input = form.querySelector("input");
      const digits = (input?.value || "").replace(/\D/g, "");
      setControlDisabled(
        form.querySelector("button[type=submit]"),
        true,
        digits.length === POSTAL_CODE_DIGIT_COUNT
          ? copy.text.postalCodeNotRecognizedToast
          : copy.text.enterPostalCodeToCalculateToast,
      );
    });
  }
  document.querySelectorAll(".freight").forEach((form) => {
    const input = form.querySelector("input");
    input?.addEventListener("input", () => {
      input.value = maskPostalCode(input.value);
      syncFreightButtons();
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const button = form.querySelector("button[type=submit]");
      if (button instanceof HTMLButtonElement && button.disabled) {
        return;
      }
      applyPostalCode(input?.value || "", input, true);
    });
  });
  applyPostalCode(readSavedPostalCode(), null, false);
  const savedPostalCode = readSavedPostalCode().replace(/\D/g, "");
  const savedFreightEstimate = readSavedFreightEstimate(savedPostalCode);
  if (savedPostalCode.length === POSTAL_CODE_DIGIT_COUNT && savedFreightEstimate) {
    showFreight(savedFreightEstimate, "ok");
  }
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
    document.documentElement.style.setProperty(
      "--scroll-tail-adjust",
      lengthInRemFromPixels(footerH + FOOTER_SCROLL_GAP_IN_PIXELS),
    );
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
    if (distance <= FOOTER_REVEAL_DISTANCE_IN_PIXELS && !isHeaderNavigationScrolling) {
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
  document.querySelector("main")?.addEventListener(
    "scrollend",
    () => {
      isHeaderNavigationScrolling = false;
    },
    { passive: true },
  );
  window.addEventListener("resize", placeFloats);
  toTop?.addEventListener("click", (event) => {
    event.preventDefault();
    const scroller = document.querySelector("main");
    if (scroller) {
      scroller.scrollTop = 0;
    }
  });
  syncToTop();
  document.querySelectorAll("[data-order='whatsapp']").forEach((link) => {
    if (!link.getAttribute("href") || link.getAttribute("href") === "#") {
      link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(EMPTY_ORDER_TEXT)}`;
    }
  });
  document.addEventListener("input", (event) => {
    const input = event.target.closest?.("[name=event-date]");
    if (!input) {
      return;
    }
    const digits = input.value.replace(/\D/g, "").slice(0, EVENT_DATE_DIGIT_COUNT);
    const parts = [
      digits.slice(0, DATE_PART_DIGIT_COUNT),
      digits.slice(DATE_PART_DIGIT_COUNT, MONTH_SLICE_END),
      digits.slice(MONTH_SLICE_END, EVENT_DATE_DIGIT_COUNT),
    ].filter((part) => part);
    input.value = parts.join("/");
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
    const tipWidth = pageTip.offsetWidth || TIP_FALLBACK_WIDTH_IN_PIXELS;
    const clearance = TIP_CLEARANCE_IN_PIXELS;
    const canFitAbove = rect.top >= tipHeight + clearance;
    const canFitBelow = window.innerHeight - rect.bottom >= tipHeight + clearance;
    const canFitRight = window.innerWidth - rect.right >= tipWidth + clearance;
    const canFitLeft = rect.left >= tipWidth + clearance;
    const prefersLeft = rect.right + tipWidth / CENTER_DIVISOR > window.innerWidth;
    let tipPositionName = "bottom";
    switch (true) {
      case canFitLeft && prefersLeft: {
        tipPositionName = "left";
        break;
      }
      case canFitAbove: {
        tipPositionName = "";
        break;
      }
      case canFitBelow: {
        tipPositionName = "bottom";
        break;
      }
      case canFitLeft: {
        tipPositionName = "left";
        break;
      }
      case canFitRight: {
        tipPositionName = "right";
        break;
      }
    }
    pageTip.dataset.position = tipPositionName;
    switch (tipPositionName) {
      case "right": {
        pageTip.style.left = `${rect.right + PAGE_TIP_GAP_IN_PIXELS}px`;
        pageTip.style.top = `${rect.top + rect.height / CENTER_DIVISOR}px`;
        break;
      }
      case "left": {
        pageTip.style.left = `${rect.left - PAGE_TIP_GAP_IN_PIXELS}px`;
        pageTip.style.top = `${rect.top + rect.height / CENTER_DIVISOR}px`;
        break;
      }
      case "": {
        pageTip.style.left = `${Math.min(
          Math.max(rect.left + rect.width / CENTER_DIVISOR, tipWidth / CENTER_DIVISOR + clearance),
          window.innerWidth - tipWidth / CENTER_DIVISOR - clearance,
        )}px`;
        pageTip.style.top = `${rect.top - PAGE_TIP_GAP_IN_PIXELS}px`;
        break;
      }
      case "bottom": {
        pageTip.style.left = `${Math.min(
          Math.max(rect.left + rect.width / CENTER_DIVISOR, tipWidth / CENTER_DIVISOR + clearance),
          window.innerWidth - tipWidth / CENTER_DIVISOR - clearance,
        )}px`;
        pageTip.style.top = `${rect.bottom + PAGE_TIP_GAP_IN_PIXELS}px`;
        break;
      }
    }
  }
  function showPageTip(host) {
    const text = host.getAttribute("data-tip");
    if (!text) {
      return;
    }
    if (pageTipHost === host) {
      window.clearTimeout(pageTip._tipTimer);
      if (pageTip.hidden) {
        pageTip.hidden = false;
      }
      pageTip.setAttribute("data-in", "");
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
    host.removeAttribute("data-tip-dismissed");
    if (event.relatedTarget && host.contains(event.relatedTarget)) {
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
  document.addEventListener("click", (event) => {
    const host = event.target.closest?.("[data-tip]");
    if (!host) {
      return;
    }
    host.setAttribute("data-tip-dismissed", "");
    hidePageTip();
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

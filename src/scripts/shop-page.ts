import {
  FEEDBACK_CAROUSEL_MINIMUM_SET_COUNT,
  FEEDBACK_PREVIEW_MAX_LENGTH_IN_CHARACTERS,
  FILTER_QUERY_PARAMETER,
  FILTER_CARD_STAGGER_IN_MILLISECONDS,
  INITIAL_FEEDBACK_COUNT,
  MEDIA_HAVE_METADATA,
  PANEL_CLOSE_DELAY_IN_MILLISECONDS,
  PANEL_CLOSE_DURATION_IN_MILLISECONDS,
  PANEL_EXIT_DURATION_IN_MILLISECONDS,
  PANEL_OPEN_DURATION_IN_MILLISECONDS,
  PROCESS_STEP_STAGGER_IN_MILLISECONDS,
  REVEAL_STEP_DELAY_IN_MILLISECONDS,
  REVEAL_STEP_DELAY_LIMIT_IN_MILLISECONDS,
  REVEAL_VISIBILITY_RATIO,
  SCROLL_ANCHOR_GAP_IN_PIXELS,
  SCROLL_END_SLACK_IN_PIXELS,
  SCROLL_SPY_MARKER_IN_PIXELS,
  THEME_TRANSITION_DELAY_IN_MILLISECONDS,
} from "#shop/shop-constants.ts";
import { getCategoriesFromApi } from "#source/category-api-client.ts";
import { copy, formatCopyText } from "#source/copy.ts";
import { getFeedbacks } from "#source/feedback-repository.ts";

type NavigationState = {
  isHeaderNavigationScrolling: boolean;
};

type ShopPageDependencies = {
  cartPanel: Element | null;
  closeCart: (callback?: () => void) => void;
  navigationState: NavigationState;
  productOrderText: (root: HTMLElement) => string;
  refreshOrderLinks: () => void;
  whatsappNumber: string;
};

export function initializeShopPage(dependencies: ShopPageDependencies) {
  const {
    cartPanel,
    closeCart,
    navigationState,
    productOrderText,
    refreshOrderLinks,
    whatsappNumber,
  } = dependencies;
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
      navigationState.isHeaderNavigationScrolling = true;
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
  function applyFilter(category) {
    const filterChips = document.querySelectorAll("[data-filter]");
    filterChips.forEach((chip) => {
      const isMatch = chip.getAttribute("data-filter") === category;
      chip.toggleAttribute("data-active", isMatch);
      chip.setAttribute("aria-selected", String(isMatch));
    });
    const url = new URL(window.location.href);
    if (category === "todos") {
      url.searchParams.delete(FILTER_QUERY_PARAMETER);
    } else {
      url.searchParams.set(FILTER_QUERY_PARAMETER, category);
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
    const requested = new URL(window.location.href).searchParams.get(FILTER_QUERY_PARAMETER);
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
    const requested = new URL(window.location.href).searchParams.get(FILTER_QUERY_PARAMETER);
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
    link.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
  });
  document.querySelectorAll("[data-slot='product-order']").forEach((link) => {
    const root = link.closest<HTMLElement>(".product-detail");
    if (!root) {
      return;
    }
    const updateOrderMessage = () => {
      link.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(productOrderText(root))}`;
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
  return { applyFilter, hydrateCategories, hydrateFeedbacks };
}

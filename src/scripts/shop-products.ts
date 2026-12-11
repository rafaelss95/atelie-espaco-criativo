import {
  CENTER_DIVISOR,
  FLY_ARC_HEIGHT_IN_PIXELS,
  FLY_ARC_MINIMUM_IN_PIXELS,
  FLY_ARC_SPAN_RATIO,
  FLY_CURVE_RATIO,
  FLY_END_OPACITY,
  FLY_MINIMUM_SIZE_IN_PIXELS,
  FLY_TO_CART_DURATION_IN_MILLISECONDS,
  FILTER_QUERY_PARAMETER,
  SMALL_PACK_QUANTITY,
} from "#shop/shop-constants.ts";
import { copy, formatCopyText } from "#source/copy.ts";
import { getProductsFromApi } from "#source/product-api-client.ts";
import { getPromotionRulesFromApi, resolveProductPrice } from "#source/promotions.ts";

type ShopProductsDependencies = {
  addKit: (...args: never[]) => void;
  applyFilter: (filter: string) => void;
  assetPath: (path: string) => string;
  cartClose: Element | null;
  cartImageSource: (image: Element | null) => string;
  cartPanel: HTMLElement | null;
  cartToggle: HTMLElement | null;
  closeCart: () => void;
  currentCatalogCategoryByProductId: Record<string, string>;
  currentPiecePriceByProductId: Record<string, number>;
  currentProductIdByRouteSlug: Map<string, string>;
  currentProductPieceMixById: Map<string, unknown>;
  formatReais: (value: number) => string;
  getCurrentPromotionRules: () => Awaited<ReturnType<typeof getPromotionRulesFromApi>>;
  hidePageTip: () => void;
  hydrateCategories: () => Promise<void>;
  hydrateFeedbacks: () => Promise<void>;
  hydrateProductGallery: (stage: HTMLElement) => Promise<void>;
  initializeProductImageGallery: (stage: Element) => void;
  openCart: () => void;
  piecePriceFromOffer: (offer: Element | null | undefined) => number | null;
  prefersReduce: () => boolean;
  scheduleProductArt: () => void;
  setPromotionRules: (rules: Awaited<ReturnType<typeof getPromotionRulesFromApi>>) => void;
  syncProductPiecePrices: () => void;
  syncSheetDeal: () => void;
};

export function initializeShopProducts(dependencies: ShopProductsDependencies) {
  const {
    addKit,
    applyFilter,
    assetPath,
    cartImageSource,
    cartClose,
    cartPanel,
    cartToggle,
    closeCart,
    currentCatalogCategoryByProductId,
    currentPiecePriceByProductId,
    getCurrentPromotionRules,
    currentProductIdByRouteSlug,
    currentProductPieceMixById,
    formatReais,
    hidePageTip,
    initializeProductImageGallery,
    hydrateCategories,
    hydrateFeedbacks,
    hydrateProductGallery,
    openCart,
    piecePriceFromOffer,
    prefersReduce,
    scheduleProductArt,
    setPromotionRules,
    syncProductPiecePrices,
    syncSheetDeal,
  } = dependencies;
  function findCartImageSource(image: Element | null) {
    return cartImageSource(image);
  }
  async function hydrateCatalogProducts() {
    const [products, promotionRules] = await Promise.all([
      getProductsFromApi(),
      getPromotionRulesFromApi(),
    ]);
    setPromotionRules(promotionRules);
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
          getCurrentPromotionRules(),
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
    const requested = new URL(window.location.href).searchParams.get(FILTER_QUERY_PARAMETER);
    const active = document.querySelector(`[data-filter="${requested || "todos"}"]`);
    applyFilter(active?.getAttribute("data-filter") || "todos");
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
      addKit(name, price, findCartImageSource(image), image?.alt || name, person);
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
}

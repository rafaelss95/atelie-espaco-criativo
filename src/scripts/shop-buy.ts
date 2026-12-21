import type { CartPerson } from '#shop/shop-cart-store.ts';
import type { Shop } from '#shop/shop-state.ts';
import { openCart } from '#shop/shop-cart-panel.ts';
import { addKit } from '#shop/shop-cart-store.ts';
import { assetPath, bump } from '#shop/shop-cart-view.ts';
import {
  fieldValue,
  findPart,
  findParts,
  prefersReducedMotion,
  closestPart,
  isHidden,
} from '#shop/shop-elements.ts';
import { piecePrice, syncCouponDeals, syncPriceOffers } from '#shop/shop-price-offers.ts';
import { formatReais } from '#shop/shop-prices.ts';
import { scheduleProductArt } from '#shop/shop-product-art.ts';
import { readStored, StorageKind, writeStored } from '#shop/shop-storage.ts';

const HALF = 0.5;
const CART_OPENED_STORAGE_KEY = 'atelie-cart-opened';
const flight = {
  arcHeightInPixels: 160,
  arcMinimumInPixels: 80,
  arcSpanRatio: 0.22,
  curveRatio: 0.42,
  durationInMilliseconds: 980,
  easing: 'cubic-bezier(0.33, 0.04, 0.18, 1)',
  endOpacity: 0.15,
  minimumSizeInPixels: 2,
};

export function startBuyButtons(shop: Shop): void {
  const { signal } = shop;
  for (const button of findParts('buy-button', HTMLButtonElement)) {
    button.addEventListener(
      'click',
      (event) => {
        event.preventDefault();
        event.stopPropagation();
        buyKit(shop, button);
      },
      { signal },
    );
  }
  for (const form of findParts('product-form', HTMLFormElement)) {
    form.addEventListener(
      'input',
      () => {
        scheduleProductArt(shop);
      },
      { signal },
    );
    form.addEventListener(
      'change',
      (event) => {
        if (!(event.target instanceof HTMLInputElement) || event.target.name !== 'person-units') {
          return;
        }
        syncPriceOffers();
        syncCouponDeals(shop.state);
        scheduleProductArt(shop);
      },
      { signal },
    );
  }
  findPart('products-grid', HTMLElement)?.addEventListener(
    'click',
    (event) => {
      const card = closestPart(event.target, 'product-card', HTMLElement);
      const isControl =
        event.target instanceof Element && event.target.closest('button, a') != null;
      if (!isControl && card?.dataset.page != null) {
        location.href = card.dataset.page;
      }
    },
    { signal },
  );
  scheduleProductArt(shop);
}

function buyKit(shop: Shop, button: HTMLButtonElement): void {
  const root = button.closest<HTMLElement>(
    '[data-part="product-detail"], [data-part="product-card"]',
  );
  const name = root == null ? null : findPart('product-title', HTMLElement, root)?.textContent;
  if (root == null || name == null || name.trim().length === 0) {
    return;
  }
  const image = kitImage(root);
  addKit(shop, kitFrom(root, name.trim(), image));
  flyToCart(shop, image ?? root);
  if (readStored(StorageKind.SESSION, CART_OPENED_STORAGE_KEY) === '1') {
    return;
  }
  writeStored(StorageKind.SESSION, CART_OPENED_STORAGE_KEY, '1');
  if (isHidden(shop.elements.cartPanel)) {
    openCart(shop);
  }
}

function kitFrom(root: HTMLElement, name: string, image: KitImage | null): NewKit {
  const price = piecePrice(findPart('price-offer', HTMLElement, root));
  return {
    image: cartImageSource(image) ?? '',
    imageAlt: image instanceof HTMLImageElement && image.alt.length > 0 ? image.alt : name,
    name,
    person: cartPerson(findPart('product-form', HTMLFormElement, root)),
    price: price == null ? '' : formatReais(price),
    productId: root.dataset.productId ?? '',
  };
}

function kitImage(root: HTMLElement): KitImage | null {
  return (
    findPart('product-art-live', SVGSVGElement, root) ??
    findPart('active-product-image', HTMLImageElement, root)
  );
}

function cartImageSource(image: Element | null): string | null {
  if (image instanceof HTMLImageElement) {
    return assetPath(image.currentSrc.length > 0 ? image.currentSrc : image.src);
  }
  if (!(image instanceof SVGSVGElement)) {
    return null;
  }
  const clone = image.cloneNode(true);
  if (!(clone instanceof SVGSVGElement)) {
    return null;
  }
  const style = getComputedStyle(image);
  for (const property of style) {
    if (!property.startsWith('--')) {
      continue;
    }
    clone.style.setProperty(property, style.getPropertyValue(property));
  }
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(clone.outerHTML)}`;
}

function cartPerson(form: HTMLFormElement | null): CartPerson {
  return {
    age: fieldValue(form, '[name=person-age]'),
    color: fieldValue(form, '[name=person-color]'),
    date: fieldValue(form, '[name=event-date]'),
    gender: fieldValue(form, '[name=person-gender]:checked'),
    name: fieldValue(form, '[name=person-name]'),
    notes: fieldValue(form, '[name=person-notes]'),
    units: fieldValue(form, '[name=person-units]:checked'),
  };
}

function flightPath(start: DOMRect, end: DOMRect): string {
  const from = { left: start.left + start.width * HALF, top: start.top + start.height * HALF };
  const to = { left: end.left + end.width * HALF, top: end.top + end.height * HALF };
  const controlLeft = from.left + (to.left - from.left) * flight.curveRatio;
  const arc = Math.min(
    flight.arcHeightInPixels,
    Math.max(flight.arcMinimumInPixels, Math.abs(to.left - from.left) * flight.arcSpanRatio),
  );
  const controlTop = Math.min(from.top, to.top) - arc;
  return `path("M ${String(from.left)} ${String(from.top)} Q ${String(controlLeft)} ${String(controlTop)} ${String(to.left)} ${String(to.top)}")`;
}

function flyToCart(shop: Shop, from: Element): void {
  const { cartEdge, cartToggle } = shop.elements;
  const start = from.getBoundingClientRect();
  const isTooSmall =
    start.width < flight.minimumSizeInPixels || start.height < flight.minimumSizeInPixels;
  const ghost = from.cloneNode(true);
  if (
    prefersReducedMotion() ||
    isTooSmall ||
    !(ghost instanceof HTMLElement || ghost instanceof SVGElement)
  ) {
    return;
  }
  ghost.toggleAttribute('data-cart-fly', true);
  ghost.setAttribute('aria-hidden', 'true');
  ghost.removeAttribute('id');
  Object.assign(ghost.style, {
    height: `${String(start.height)}px`,
    left: '0px',
    offsetAnchor: 'center',
    offsetPath: flightPath(start, cartToggle.getBoundingClientRect()),
    offsetRotate: '0deg',
    top: '0px',
    width: `${String(start.width)}px`,
  });
  document.body.append(ghost);
  const animation = ghost.animate(
    [
      { offsetDistance: '0%', opacity: 1, transform: 'scale(1) rotate(0deg)' },
      { offsetDistance: '55%', opacity: 1, transform: 'scale(0.55) rotate(-6deg)' },
      { offsetDistance: '100%', opacity: flight.endOpacity, transform: 'scale(0.1) rotate(4deg)' },
    ],
    { duration: flight.durationInMilliseconds, easing: flight.easing, fill: 'forwards' },
  );
  animation.addEventListener('finish', () => {
    ghost.remove();
    bump(cartToggle);
    bump(cartEdge);
  });
}

type KitImage = HTMLImageElement | SVGSVGElement;

type NewKit = Parameters<typeof addKit>[1];

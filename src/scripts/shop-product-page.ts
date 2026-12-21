import type { Shop } from '#shop/shop-state.ts';
import type { ProductImage } from '#source/product-repository.ts';
import { assetPath } from '#shop/shop-cart-view.ts';
import { rememberProduct, writeOfferPrices } from '#shop/shop-catalog.ts';
import { findPart, findParts, prefersReducedMotion } from '#shop/shop-elements.ts';
import { syncPriceOffers } from '#shop/shop-price-offers.ts';
import { scheduleProductArt, stopProductArt, syncGalleryArt } from '#shop/shop-product-art.ts';
import { getProductFromApi } from '#source/product-api-client.ts';
import { getPromotionRulesFromApi } from '#source/promotions.ts';

const GALLERY_MINIMUM_IMAGE_COUNT = 3;
const GALLERY_TRANSITION_IN_MILLISECONDS = 240;
const HTML_SUFFIX_PATTERN = /\.html$/u;

export async function hydrateProductPage(shop: Shop): Promise<void> {
  const stage = findPart('personalization-preview', HTMLElement);
  if (stage == null) {
    return;
  }
  const savedSlug = stage.dataset.productRouteSlug ?? '';
  const pathSlug = (location.pathname.split('/').at(-1) ?? '').replace(HTML_SUFFIX_PATTERN, '');
  const routeSlug = savedSlug.length > 0 ? savedSlug : pathSlug;
  const [product, promotionRules] = await Promise.all([
    getProductFromApi(routeSlug),
    getPromotionRulesFromApi(),
  ]);
  const { catalog } = shop.state;
  catalog.promotionRules = promotionRules;
  if (product == null) {
    return;
  }
  rememberProduct(catalog, product);
  const detail = findPart('product-detail', HTMLElement);
  if (detail != null) {
    detail.dataset.productCategory = product.categoryId;
    detail.dataset.productId = product.id;
    setText(detail, 'product-title', product.title);
    setText(detail, 'product-description', product.description);
    const details = [product.includes, product.finishing, product.differential];
    for (const [index, element] of findParts(
      'product-spec-detail',
      HTMLElement,
      detail,
    ).entries()) {
      element.textContent = details[index] ?? '';
    }
    const offer = findPart('price-offer', HTMLElement, detail);
    if (offer != null) {
      writeOfferPrices(catalog, offer, product);
    }
    syncPriceOffers();
  }
  showFirstImage(shop, stage, product.images);
}

export function startProductGallery(shop: Shop): void {
  document.addEventListener(
    'click',
    (event) => {
      const button =
        event.target instanceof Element
          ? event.target.closest<HTMLButtonElement>(
              '[data-part="previous-product-image"], [data-part="next-product-image"]',
            )
          : null;
      const stage = button?.closest<HTMLElement>('[data-part="personalization-preview"]');
      if (button == null || stage == null) {
        return;
      }
      const step = button.dataset.part === 'next-product-image' ? 1 : -1;
      const pending = Number(stage.dataset.pendingImageIndex);
      const current = Number.isInteger(pending) ? pending : Number(stage.dataset.imageIndex);
      void showProductImage(shop, stage, current + step);
    },
    { signal: shop.signal },
  );
}

function galleryImages(stage: HTMLElement): ReadonlyArray<ProductImage> {
  try {
    const images: unknown = JSON.parse(stage.dataset.images ?? '[]');
    return Array.isArray(images) ? images.filter((image) => isProductImage(image)) : [];
  } catch {
    return [];
  }
}

function isProductImage(value: unknown): value is ProductImage {
  if (typeof value !== 'object' || value == null) {
    return false;
  }
  const image = new Map(Object.entries(value));
  return typeof image.get('alt') === 'string' && typeof image.get('src') === 'string';
}

function setText(root: ParentNode, name: string, text: string): void {
  const element = findPart(name, HTMLElement, root);
  if (element != null) {
    element.textContent = text;
  }
}

function showFirstImage(shop: Shop, stage: HTMLElement, images: ReadonlyArray<ProductImage>): void {
  const { dataset } = stage;
  dataset.images = JSON.stringify(images);
  dataset.imageIndex = '0';
  const [firstImage] = images;
  const image = findPart('active-product-image', HTMLImageElement, stage);
  if (firstImage != null && image != null) {
    image.src = assetPath(firstImage.src);
    image.alt = firstImage.alt;
    image.hidden = false;
    dataset.artSource = image.getAttribute('src') ?? '';
  }
  const controls = findPart('product-image-controls', HTMLElement, stage);
  if (controls != null) {
    controls.hidden = images.length < GALLERY_MINIMUM_IMAGE_COUNT;
  }
  scheduleProductArt(shop);
}

async function showProductImage(shop: Shop, stage: HTMLElement, index: number): Promise<void> {
  const { dataset } = stage;
  const images = galleryImages(stage);
  const wrappedIndex = ((index % images.length) + images.length) % images.length;
  const selected = images[wrappedIndex];
  if (selected == null || wrappedIndex === Number(dataset.imageIndex)) {
    return;
  }
  if (dataset.imageChanging === 'true') {
    dataset.pendingImageIndex = String(wrappedIndex);
    return;
  }
  dataset.galleryActive = 'true';
  syncGalleryArt(stage);
  stopProductArt(shop, stage);
  dataset.imageChanging = 'true';
  const isShown = await swapImages(stage, selected, wrappedIndex);
  delete dataset.imageChanging;
  if (!isShown) {
    delete dataset.pendingImageIndex;
    delete dataset.galleryActive;
    const galleryArt = findPart('product-gallery-art', HTMLElement, stage);
    if (galleryArt != null) {
      galleryArt.hidden = true;
    }
    scheduleProductArt(shop);
    return;
  }
  syncGalleryArt(stage);
  const pending = Number(dataset.pendingImageIndex);
  delete dataset.pendingImageIndex;
  if (Number.isInteger(pending) && pending !== wrappedIndex) {
    void showProductImage(shop, stage, pending);
  }
}

async function swapImages(
  stage: HTMLElement,
  selected: ProductImage,
  index: number,
): Promise<boolean> {
  const { dataset } = stage;
  const active = findPart('active-product-image', HTMLImageElement, stage);
  const next = findPart('product-image-next', HTMLImageElement, stage);
  if (active == null || next == null) {
    return false;
  }
  next.hidden = false;
  next.loading = 'eager';
  next.removeAttribute('sizes');
  next.removeAttribute('srcset');
  next.src = assetPath(selected.src);
  next.alt = selected.alt;
  await next.decode().catch(() => null);
  if (next.naturalWidth === 0) {
    return false;
  }
  active.dataset.part = 'product-image-next';
  next.dataset.part = 'active-product-image';
  active.setAttribute('aria-hidden', 'true');
  next.removeAttribute('aria-hidden');
  dataset.imageIndex = String(index);
  await new Promise<void>((resolve) => {
    const finish = (): void => {
      active.removeEventListener('transitionend', finish);
      resolve();
    };
    active.addEventListener('transitionend', finish, { once: true });
    globalThis.setTimeout(finish, prefersReducedMotion() ? 0 : GALLERY_TRANSITION_IN_MILLISECONDS);
  });
  return true;
}

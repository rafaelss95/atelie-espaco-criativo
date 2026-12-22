import type { Shop } from '#shop/shop-state.ts';
import type { ProductApiRecord } from '#source/product-repository.ts';
import { assetPath } from '#shop/shop-cart-view.ts';
import { applyRequestedFilter } from '#shop/shop-catalog-filters.ts';
import { rememberProduct, writeOfferPrices } from '#shop/shop-catalog.ts';
import { cloneTemplate, findPart } from '#shop/shop-elements.ts';
import { syncPriceOffers } from '#shop/shop-price-offers.ts';
import { allFilterLabelWithCount, copy } from '#source/copy.ts';
import { getProductsFromApi } from '#source/product-api-client.ts';
import { getPromotionRulesFromApi } from '#source/promotions.ts';

const CAPITAL_LETTER_PATTERN = /[A-Z]/gu;

export async function hydrateCatalogProducts(shop: Shop): Promise<void> {
  const [products, promotionRules] = await Promise.all([
    getProductsFromApi(),
    getPromotionRulesFromApi(),
  ]);
  const { catalog } = shop.state;
  catalog.promotionRules = promotionRules;
  if (products == null) {
    showCatalogFailure();
    return;
  }
  for (const product of products) {
    rememberProduct(catalog, product);
  }
  const grid = findPart('products-grid', HTMLElement);
  if (grid == null) {
    return;
  }
  grid.replaceChildren(...products.flatMap((product) => productCard(shop, product)));
  const allFilter = document.querySelector('[data-filter="todos"]');
  const allFilterLabel = allFilter == null ? null : findPart('pill-label', HTMLElement, allFilter);
  if (allFilterLabel != null) {
    allFilterLabel.textContent = allFilterLabelWithCount(products.length);
  }
  syncPriceOffers();
  applyRequestedFilter();
}

function productCard(shop: Shop, product: ProductApiRecord): HTMLElement[] {
  const card = cloneTemplate('product-card-template', HTMLElement);
  const [firstImage] = product.images;
  if (card == null || firstImage == null) {
    return [];
  }
  card.id = product.id.replaceAll(CAPITAL_LETTER_PATTERN, (letter) => `-${letter.toLowerCase()}`);
  card.dataset.category = product.categoryId;
  card.dataset.page = product.pagePath;
  const image = findPart('product-image', HTMLImageElement, card);
  if (image != null) {
    image.src = assetPath(firstImage.src);
    image.alt = firstImage.alt;
    image.hidden = false;
  }
  const links: [string, string][] = [
    ['product-link', product.title],
    ['product-order', copy.text.chooseKitButton],
  ];
  for (const [name, text] of links) {
    const link = findPart(name, HTMLAnchorElement, card);
    if (link == null) {
      continue;
    }
    link.href = product.pagePath;
    link.textContent = text;
  }
  const texts: [string, string][] = [
    ['product-description', product.description],
    ['product-includes', product.includes],
    ['product-finishing', product.finishing],
    ['product-differential', product.differential],
  ];
  for (const [name, text] of texts) {
    const element = findPart(name, HTMLElement, card);
    if (element == null) {
      continue;
    }
    element.textContent = text;
  }
  const offer = findPart('price-offer', HTMLElement, card);
  if (offer != null) {
    writeOfferPrices(shop.state.catalog, offer, product);
  }
  return [card];
}

function showCatalogFailure(): void {
  const status = cloneTemplate('catalog-unavailable-template', HTMLElement);
  if (status == null) {
    return;
  }
  status.dataset.state = 'no';
  status.textContent = copy.text.catalogUnavailableMessage;
  findPart('filter-bar', HTMLElement)?.replaceWith(status);
}

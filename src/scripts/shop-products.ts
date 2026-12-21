import type { Shop } from '#shop/shop-state.ts';
import type { ProductApiRecord } from '#source/product-repository.ts';
import { assetPath } from '#shop/shop-cart-view.ts';
import { applyRequestedFilter } from '#shop/shop-catalog-filters.ts';
import { rememberProduct, writeOfferPrices } from '#shop/shop-catalog.ts';
import { cloneTemplate, findPart, findParts } from '#shop/shop-elements.ts';
import { syncPriceOffers } from '#shop/shop-price-offers.ts';
import { allFilterLabelWithCount, copy } from '#source/copy.ts';
import { getProductsFromApi } from '#source/product-api-client.ts';
import { getPromotionRulesFromApi } from '#source/promotions.ts';

const CAPITAL_LETTER_PATTERN = /[A-Z]/gu;

enum ProductTheme {
  BAPTISM = 'baptism',
  GENDER_REVEAL = 'gender-reveal',
  KIT = 'kit',
}

const themeByCategory = new Map([
  ['batizado', ProductTheme.BAPTISM],
  ['cha-revelacao', ProductTheme.GENDER_REVEAL],
]);

export async function hydrateCatalogProducts(shop: Shop): Promise<void> {
  const [products, promotionRules] = await Promise.all([
    getProductsFromApi(),
    getPromotionRulesFromApi(),
  ]);
  const { catalog } = shop.state;
  catalog.promotionRules = promotionRules;
  if (products == null) {
    return;
  }
  for (const product of products) {
    rememberProduct(catalog, product);
  }
  showHighlights(products.filter((product) => product.isFeatured));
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
  const thumbnail = findPart('product-thumbnail', HTMLElement, card);
  if (thumbnail != null) {
    thumbnail.dataset.theme = productTheme(product.categoryId);
  }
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

function productTheme(categoryId: string): ProductTheme {
  return themeByCategory.get(categoryId) ?? ProductTheme.KIT;
}

function showHighlight(highlight: HTMLAnchorElement, product: ProductApiRecord | null): void {
  const image = findPart('product-highlight-image', HTMLImageElement, highlight);
  const [firstImage] = product?.images ?? [];
  if (product == null || firstImage == null || image == null) {
    highlight.toggleAttribute('hidden', true);
    return;
  }
  highlight.setAttribute('href', product.pagePath);
  Object.assign(highlight.dataset, { category: product.categoryId });
  Object.assign(image, { alt: firstImage.alt, hidden: false, src: assetPath(firstImage.src) });
  findPart('product-highlight-title', HTMLElement, highlight)?.replaceChildren(product.title);
  highlight.toggleAttribute('hidden', false);
}

function showHighlights(products: ReadonlyArray<ProductApiRecord>): void {
  for (const [index, highlight] of findParts('product-highlight', HTMLAnchorElement).entries()) {
    showHighlight(highlight, products[index] ?? null);
  }
}

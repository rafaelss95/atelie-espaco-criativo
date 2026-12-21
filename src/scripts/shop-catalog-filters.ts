import type { Shop } from '#shop/shop-state.ts';
import { findPart, findParts, restartAnimation } from '#shop/shop-elements.ts';
import { getCategoriesFromApi } from '#source/category-api-client.ts';

const ALL_FILTER = 'todos';
const FILTER_CARD_STAGGER_IN_MILLISECONDS = 55;
const FILTER_QUERY_PARAMETER = 'filtro';

function applyFilter(category: string): void {
  for (const chip of document.querySelectorAll<HTMLElement>('[data-filter]')) {
    const isMatch = chip.dataset.filter === category;
    chip.toggleAttribute('data-active', isMatch);
    chip.setAttribute('aria-selected', String(isMatch));
  }
  let visibleIndex = 0;
  for (const card of findParts('product-card', HTMLElement)) {
    const isShown = category === ALL_FILTER || card.dataset.category === category;
    card.hidden = !isShown;
    delete card.dataset.filtering;
    if (!isShown) {
      continue;
    }
    card.style.animationDelay = `${String(visibleIndex * FILTER_CARD_STAGGER_IN_MILLISECONDS)}ms`;
    restartAnimation(card, 'data-filtering');
    visibleIndex += 1;
  }
}

export function applyRequestedFilter(): void {
  const requested = new URL(location.href).searchParams.get(FILTER_QUERY_PARAMETER) ?? ALL_FILTER;
  const isKnown = document.querySelector(`[data-filter="${CSS.escape(requested)}"]`) != null;
  applyFilter(isKnown ? requested : ALL_FILTER);
}

export async function hydrateCategories(): Promise<void> {
  const allFilter = document.querySelector<HTMLElement>(`[data-filter="${ALL_FILTER}"]`);
  const template = findPart('category-filter-template', HTMLTemplateElement);
  if (allFilter == null || template == null) {
    return;
  }
  const categories = await getCategoriesFromApi();
  const filters = categories.flatMap((category) => {
    const filter = template.content.firstElementChild?.cloneNode(true);
    if (!(filter instanceof HTMLElement)) {
      return [];
    }
    filter.dataset.filter = category.id;
    filter.setAttribute('aria-label', category.label);
    const label = findPart('pill-label', HTMLElement, filter);
    if (label != null) {
      label.textContent = category.label;
    }
    const icon = document
      .querySelector<HTMLTemplateElement>(
        `template[data-part="category-icon-template"][data-kind="${CSS.escape(category.id)}"]`,
      )
      ?.content.firstElementChild?.cloneNode(true);
    if (icon != null) {
      findPart('pill-icon', HTMLElement, filter)?.replaceWith(icon);
    }
    return [filter];
  });
  for (const filter of document.querySelectorAll(
    `[data-filter]:not([data-filter="${ALL_FILTER}"])`,
  )) {
    filter.remove();
  }
  allFilter.after(...filters);
  applyRequestedFilter();
}

function saveFilter(category: string): void {
  const url = new URL(location.href);
  if (category === ALL_FILTER) {
    url.searchParams.delete(FILTER_QUERY_PARAMETER);
  } else {
    url.searchParams.set(FILTER_QUERY_PARAMETER, category);
  }
  history.replaceState({}, '', url);
}

export function startCatalogFilters(shop: Shop): void {
  const { signal } = shop;
  findPart('filter-bar', HTMLElement)?.addEventListener(
    'click',
    (event) => {
      const chip =
        event.target instanceof Element ? event.target.closest<HTMLElement>('[data-filter]') : null;
      if (chip?.dataset.filter != null) {
        applyFilter(chip.dataset.filter);
        saveFilter(chip.dataset.filter);
      }
    },
    { signal },
  );
  globalThis.addEventListener('hashchange', showProductFromHash, { signal });
  globalThis.addEventListener(
    'pageshow',
    () => {
      if (findPart('products-grid', HTMLElement) != null) {
        applyRequestedFilter();
      }
    },
    { signal },
  );
  showProductFromHash();
}

function showProductFromHash(): void {
  const identifier = decodeURIComponent(location.hash.replace(/^#/u, ''));
  const card =
    identifier.length === 0
      ? null
      : document.querySelector<HTMLElement>(`#${CSS.escape(identifier)}`);
  if (card?.dataset.part !== 'product-card') {
    return;
  }
  applyFilter(ALL_FILTER);
  saveFilter(ALL_FILTER);
  card.scrollIntoView({ block: 'center' });
}

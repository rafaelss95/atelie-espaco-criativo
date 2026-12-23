import { requiredPart } from '#store/store-elements.ts';

export function createStoreState(): StoreState {
  return {
    isFaqMoving: false,
    isFooterHeld: false,
    isHeaderNavigationScrolling: false,
    tooltipHost: null,
  };
}

export function storeElements(): StoreElements {
  return { pageTooltip: requiredPart('page-tooltip', HTMLElement) };
}

export type Store = { elements: StoreElements; signal: AbortSignal; state: StoreState };

type StoreElements = { pageTooltip: HTMLElement };

type StoreState = {
  isFaqMoving: boolean;
  isFooterHeld: boolean;
  isHeaderNavigationScrolling: boolean;
  tooltipHost: HTMLElement | null;
};

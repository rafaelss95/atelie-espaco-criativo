import { requiredPart } from '#shop/shop-elements.ts';

export function createShopState(): ShopState {
  return {
    isFaqMoving: false,
    isFooterHeld: false,
    isHeaderNavigationScrolling: false,
    tooltipHost: null,
  };
}

export function shopElements(): ShopElements {
  return { pageTooltip: requiredPart('page-tooltip', HTMLElement) };
}

export type Shop = { elements: ShopElements; signal: AbortSignal; state: ShopState };

type ShopElements = { pageTooltip: HTMLElement };

type ShopState = {
  isFaqMoving: boolean;
  isFooterHeld: boolean;
  isHeaderNavigationScrolling: boolean;
  tooltipHost: HTMLElement | null;
};

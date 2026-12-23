import { requiredPart } from '#scripts/elements.ts';

export function createPageState(): PageState {
  return {
    isFaqMoving: false,
    isFooterHeld: false,
    isHeaderNavigationScrolling: false,
    tooltipHost: null,
  };
}

export function pageElements(): PageElements {
  return { pageTooltip: requiredPart('page-tooltip', HTMLElement) };
}

export type Page = { elements: PageElements; signal: AbortSignal; state: PageState };

type PageElements = { pageTooltip: HTMLElement };

type PageState = {
  isFaqMoving: boolean;
  isFooterHeld: boolean;
  isHeaderNavigationScrolling: boolean;
  tooltipHost: HTMLElement | null;
};

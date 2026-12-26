export type Page = { signal: AbortSignal; state: PageState };

type PageState = { isFaqMoving: boolean; isFooterHeld: boolean };

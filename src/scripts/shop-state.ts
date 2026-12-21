import type { ProductPieceMix } from '#source/product-repository.ts';
import type { PromotionRule } from '#source/promotions.ts';
import { findParts, requiredPart } from '#shop/shop-elements.ts';

export enum CartChangeKind {
  DOWN = 'down',
  ENTER = 'enter',
  UP = 'up',
}

export enum NoteState {
  LOADING = 'loading',
  NO = 'no',
  OK = 'ok',
}

export function createShopState(): ShopState {
  return {
    cart: [],
    cartCloseNumber: 0,
    catalog: {
      categoryByProductId: new Map(),
      pieceMixByProductId: new Map(),
      piecePriceByProductId: new Map(),
      productIdByRouteSlug: new Map(),
      promotionRules: [],
    },
    coupon: null,
    couponLookupNumber: 0,
    couponNote: { state: null, text: '' },
    freightNote: { state: null, text: '' },
    freightLookupNumber: 0,
    isHeaderNavigationScrolling: false,
    isReady: false,
    lastCartPieceCount: null,
    lockedScrollTop: 0,
    productArt: { key: '', timer: null },
    tooltipHost: null,
  };
}

export function cartElements(): CartElements {
  return {
    cartClear: requiredPart('cart-clear', HTMLButtonElement),
    cartClose: requiredPart('cart-close', HTMLButtonElement),
    cartCounts: findParts('cart-count', HTMLElement),
    cartEdge: requiredPart('cart-edge', HTMLButtonElement),
    cartEmpty: requiredPart('cart-empty', HTMLElement),
    cartList: requiredPart('cart-list', HTMLUListElement),
    cartPanel: requiredPart('cart-panel', HTMLElement),
    cartSend: requiredPart('cart-send', HTMLAnchorElement),
    cartToggle: requiredPart('cart-toggle', HTMLButtonElement),
    pageTooltip: requiredPart('page-tooltip', HTMLElement),
  };
}

export type CartElements = {
  cartClear: HTMLButtonElement;
  cartClose: HTMLButtonElement;
  cartCounts: Array<HTMLElement>;
  cartEdge: HTMLButtonElement;
  cartEmpty: HTMLElement;
  cartList: HTMLUListElement;
  cartPanel: HTMLElement;
  cartSend: HTMLAnchorElement;
  cartToggle: HTMLButtonElement;
  pageTooltip: HTMLElement;
};

export type CartChange = { index: number; kind: CartChangeKind };

export type CartItem = {
  color: string;
  eventDate: string;
  gender: string;
  image: string;
  imageAlt: string;
  name: string;
  notes: string;
  page: string;
  personAge: string;
  personName: string;
  price: string;
  productId: string;
  quantity: number;
  units: string;
};

export type Catalog = {
  categoryByProductId: Map<string, string>;
  pieceMixByProductId: Map<string, ProductPieceMix | null>;
  piecePriceByProductId: Map<string, number>;
  productIdByRouteSlug: Map<string, string>;
  promotionRules: ReadonlyArray<PromotionRule>;
};

export type CheckoutNote = { state: NoteState | null; text: string };

export type Shop = { elements: CartElements; signal: AbortSignal; state: ShopState };

export type ShopState = {
  cart: Array<CartItem>;
  cartCloseNumber: number;
  catalog: Catalog;
  coupon: { code: string; discountPercentage: number } | null;
  couponLookupNumber: number;
  couponNote: CheckoutNote;
  freightNote: CheckoutNote;
  freightLookupNumber: number;
  isHeaderNavigationScrolling: boolean;
  isReady: boolean;
  lastCartPieceCount: number | null;
  lockedScrollTop: number;
  productArt: { key: string; timer: ReturnType<typeof setTimeout> | null };
  tooltipHost: HTMLElement | null;
};

import type { CartChange, CartItem, Shop } from '#shop/shop-state.ts';
import { renderCart } from '#shop/shop-cart-view.ts';
import { CartChangeKind } from '#shop/shop-state.ts';
import { readStored, StorageKind, writeStored } from '#shop/shop-storage.ts';
import { copy } from '#source/copy.ts';

const CART_STORAGE_KEY = 'atelie-cart';
const MAXIMUM_ITEM_QUANTITY = 99;
const PRODUCT_PATH_PREFIX = '/produtos/';

export function addKit(shop: Shop, kit: NewCartKit): void {
  const { cart } = shop.state;
  const found = cart.find((item) => item.name === kit.name && isSamePerson(item, kit.person));
  if (found != null) {
    found.quantity = Math.min(MAXIMUM_ITEM_QUANTITY, found.quantity + 1);
    found.image = kit.image.length > 0 ? kit.image : found.image;
    found.imageAlt = kit.imageAlt.length > 0 ? kit.imageAlt : found.imageAlt;
    saveCart(shop, { index: cart.indexOf(found), kind: CartChangeKind.UP });
    return;
  }
  cart.push({
    color: kit.person.color,
    eventDate: kit.person.date,
    gender: kit.person.gender,
    image: kit.image,
    imageAlt: kit.imageAlt,
    name: kit.name,
    notes: kit.person.notes,
    page: currentProductPath() ?? '',
    personAge: kit.person.age,
    personName: kit.person.name,
    price: kit.price === copy.text.madeToOrder ? '' : kit.price,
    productId: kit.productId,
    quantity: 1,
    units: kit.person.units,
  });
  saveCart(shop, { index: cart.length - 1, kind: CartChangeKind.ENTER });
}

export function loadCart(): CartItem[] {
  try {
    const saved: unknown = JSON.parse(readStored(StorageKind.LOCAL, CART_STORAGE_KEY) ?? '[]');
    return Array.isArray(saved) ? saved.flatMap((item) => savedCartItem(item)) : [];
  } catch {
    return [];
  }
}

export function saveCart(shop: Shop, change: CartChange | null = null): void {
  storeCart(shop);
  renderCart(shop, change);
}

export function storeCart(shop: Shop): void {
  writeStored(StorageKind.LOCAL, CART_STORAGE_KEY, JSON.stringify(shop.state.cart));
}

function currentProductPath(): string | null {
  const { pathname } = location;
  if (!pathname.includes(PRODUCT_PATH_PREFIX)) {
    return null;
  }
  const file = pathname.split('/').findLast((part) => part.length > 0) ?? '';
  return file.length === 0 ? null : `${PRODUCT_PATH_PREFIX}${file}`;
}

function isSamePerson(item: CartItem, person: CartPerson): boolean {
  const pairs = [
    [item.personName, person.name],
    [item.personAge, person.age],
    [item.units, person.units],
    [item.gender, person.gender],
    [item.color, person.color],
    [item.eventDate, person.date],
    [item.notes, person.notes],
  ];
  return pairs.every(([saved, chosen]) => saved === chosen);
}

function savedCartItem(value: unknown): CartItem[] {
  if (typeof value !== 'object' || value == null) {
    return [];
  }
  const saved = new Map(Object.entries(value));
  const name = savedText(saved, 'name');
  const quantity = Number(saved.get('quantity'));
  if (name.length === 0 || !(quantity > 0)) {
    return [];
  }
  const price = savedText(saved, 'price');
  return [
    {
      color: savedText(saved, 'color'),
      eventDate: savedText(saved, 'eventDate'),
      gender: savedText(saved, 'gender'),
      image: savedText(saved, 'image'),
      imageAlt: savedText(saved, 'imageAlt'),
      name,
      notes: savedText(saved, 'notes'),
      page: savedText(saved, 'page'),
      personAge: savedText(saved, 'personAge'),
      personName: savedText(saved, 'personName'),
      price: price === copy.text.madeToOrder ? '' : price,
      productId: savedText(saved, 'productId'),
      quantity: Math.min(MAXIMUM_ITEM_QUANTITY, Math.max(1, Math.trunc(quantity))),
      units: savedText(saved, 'units'),
    },
  ];
}

function savedText(saved: ReadonlyMap<string, unknown>, key: string): string {
  const value = saved.get(key);
  return typeof value === 'string' ? value : '';
}

export type CartPerson = {
  age: string;
  color: string;
  date: string;
  gender: string;
  name: string;
  notes: string;
  units: string;
};

export type NewCartKit = {
  image: string;
  imageAlt: string;
  name: string;
  person: CartPerson;
  price: string;
  productId: string;
};

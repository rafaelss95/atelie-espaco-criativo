import { MAXIMUM_ITEM_QUANTITY } from "#shop/shop-constants.ts";
import { copy } from "#source/copy.ts";

type CartSaveFlags = {
  enterIndex?: number;
  tickDirection?: string;
  tickIndex?: number;
};

type CartItem = {
  color?: string;
  eventDate?: string;
  gender?: string;
  image?: string;
  imageAlt?: string;
  name: string;
  notes?: string;
  page?: string;
  personAge?: string;
  personName?: string;
  price?: string;
  productId?: string;
  quantity: number;
  units?: string;
};

type CartPerson = {
  age?: string;
  color?: string;
  date?: string;
  gender?: string;
  name?: string;
  notes?: string;
  units?: string;
};

type ShopCartActionDependencies = {
  cart: CartItem[];
  saveCart: (flags?: CartSaveFlags) => void;
};

export function createShopCartActions(dependencies: ShopCartActionDependencies) {
  const { cart, saveCart } = dependencies;
  function samePersonal(item: CartItem, person: CartPerson) {
    return (
      (item.personName || "") === (person.name || "") &&
      (item.personAge || "") === (person.age || "") &&
      (item.units || "") === (person.units || "") &&
      (item.gender || "") === (person.gender || "") &&
      (item.color || "") === (person.color || "") &&
      (item.eventDate || "") === (person.date || "") &&
      (item.notes || "") === (person.notes || "")
    );
  }
  function currentProductPath() {
    const path = location.pathname;
    if (!path.includes("/produtos/")) {
      return "";
    }
    let file = "";
    for (const part of path.split("/")) {
      if (part.length > 0) {
        file = part;
      }
    }
    return file ? `/produtos/${file}` : "";
  }
  function addKit(
    name: string,
    price: string | undefined,
    image: string,
    imageAlt: string,
    person: CartPerson = {},
  ) {
    const found = cart.find((item) => item.name === name && samePersonal(item, person));
    if (found) {
      found.quantity = Math.min(MAXIMUM_ITEM_QUANTITY, found.quantity + 1);
      if (image) {
        found.image = image;
      }
      if (imageAlt) {
        found.imageAlt = imageAlt;
      }
      saveCart({ tickDirection: "up", tickIndex: cart.indexOf(found) });
    } else {
      cart.push({
        color: person.color || "",
        eventDate: person.date || "",
        gender: person.gender || "",
        image: image || "",
        imageAlt: imageAlt || "",
        name,
        notes: person.notes || "",
        page: currentProductPath(),
        personAge: person.age || "",
        personName: person.name || "",
        price: price && price !== copy.text.madeToOrder ? price : "",
        productId: document.querySelector(".product-detail")?.dataset.productId || "",
        quantity: 1,
        units: person.units || "",
      });
      saveCart({ enterIndex: cart.length - 1 });
    }
  }
  return { addKit };
}

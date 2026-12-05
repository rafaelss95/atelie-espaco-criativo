import { expect, test } from "vitest";
import { copy } from "#source/copy.ts";
import {
  applyStoreCopyTokens,
  store,
  storeJsonLd,
  whatsappSiteOrderHref,
  whatsappMeHref,
} from "#source/store.ts";

test("builds WhatsApp links from the store number", () => {
  expect(whatsappMeHref()).toBe(`https://wa.me/${store.whatsapp.number}`);
  expect(whatsappSiteOrderHref()).toContain(`https://wa.me/${store.whatsapp.number}?text=`);
});

test("interpolates WhatsApp copy tokens", () => {
  expect(applyStoreCopyTokens("📲 {whatsapp}")).toBe(`📲 ${store.whatsapp.display}`);
  expect(copy.text.whatsappPlaceOrderLine).toBe(`${store.whatsapp.display} • Fazer Pedido`);
});

test("emits Store JSON-LD without ratings", () => {
  const jsonLd = storeJsonLd();
  const raw = JSON.stringify(jsonLd);
  expect(jsonLd["@type"]).toBe("Store");
  expect(jsonLd.name).toBe(store.name);
  expect(jsonLd.sameAs).toEqual([store.instagram.url, store.shopee.url]);
  expect(raw.includes("review")).toBe(false);
  expect(raw.includes("aggregateRating")).toBe(false);
  expect(jsonLd).not.toHaveProperty("url");
});

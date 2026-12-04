const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const sourceRoot = path.join(__dirname, "..", "..");
const distIndex = path.join(sourceRoot, "dist", "index.html");
function storeField(pattern) {
  const body = fs.readFileSync(path.join(sourceRoot, "source", "store.ts"), "utf8");
  const found = body.match(pattern);
  if (!found) {
    throw new Error("Store field is missing from source/store.ts");
  }
  return found[1];
}
test("home JSON-LD Store lists Instagram and Shopee in sameAs", async () => {
  const html = fs.readFileSync(distIndex, "utf8");
  const match = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/u);
  expect(match).not.toBeNull();
  const jsonLd = JSON.parse(match[1]);
  const phone = storeField(/whatsapp:\s*\{[^}]*number: "(\d+)"/su);
  const shopeeUrl = storeField(/shopee:\s*\{[^}]*url: "(https:\/\/shopee\.com\.br\/[^"]+)"/su);
  expect(jsonLd["@type"]).toBe("Store");
  expect(jsonLd.telephone).toBe(`+${phone}`);
  expect(jsonLd.sameAs).toContain(shopeeUrl);
  expect(JSON.stringify(jsonLd).includes("aggregateRating")).toBe(false);
});

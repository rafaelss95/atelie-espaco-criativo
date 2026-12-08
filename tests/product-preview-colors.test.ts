import { afterEach, expect, test, vi } from "vitest";
import {
  productPreviewImageSource,
  readProductAccentHex,
  readProductBackgroundHex,
  syncProductPreviewColorVariables,
} from "#source/product-preview-colors.ts";

const FIRST_STYLE_PROPERTY_CALL = 1;
const SECOND_STYLE_PROPERTY_CALL = 2;

type MockProductDetail = {
  querySelector: () => unknown;
};

class MockElement {
  detail: MockProductDetail | null = null;

  closest() {
    return this.detail;
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test("uses theme accent tokens for product preview colors", () => {
  expect(readProductBackgroundHex({} as ParentNode)).toBe("var(--color-accent)");
  expect(readProductAccentHex({} as ParentNode)).toBe("var(--color-accent)");
});

test("returns no product image when the stage is absent or has no image", () => {
  expect(productPreviewImageSource(null)).toBeNull();
  expect(
    productPreviewImageSource({ querySelector: () => null } as unknown as ParentNode),
  ).toBeNull();
  expect(
    productPreviewImageSource({
      querySelector: () => ({ getAttribute: () => null }),
    } as unknown as ParentNode),
  ).toBeNull();
});

test("reads the product image source and syncs preview tokens to its stage", () => {
  const setProperty = vi.fn<(property: string, value: string) => void>();
  const stage = {
    querySelector: () => ({ getAttribute: () => "/assets/products/sample.svg" }),
    style: { setProperty },
  };
  const formElement = new MockElement();
  formElement.detail = { querySelector: () => stage };
  vi.stubGlobal("Element", MockElement);
  const form = formElement as unknown as ParentNode;
  expect(productPreviewImageSource(stage as unknown as ParentNode)).toBe(
    "/assets/products/sample.svg",
  );
  syncProductPreviewColorVariables(form);
  expect(setProperty).toHaveBeenNthCalledWith(
    FIRST_STYLE_PROPERTY_CALL,
    "--product-preview-background",
    "var(--color-accent)",
  );
  expect(setProperty).toHaveBeenNthCalledWith(
    SECOND_STYLE_PROPERTY_CALL,
    "--product-preview-accent",
    "var(--color-accent)",
  );
});

test("skips color updates when no product stage exists", () => {
  vi.stubGlobal("Element", MockElement);
  expect(() => syncProductPreviewColorVariables({} as ParentNode)).not.toThrow();
  expect(() =>
    syncProductPreviewColorVariables(new MockElement() as unknown as ParentNode),
  ).not.toThrow();
  const formElement = new MockElement();
  formElement.detail = {
    querySelector: () => ({
      style: { setProperty: vi.fn<(property: string, value: string) => void>() },
    }),
  };
  expect(() =>
    syncProductPreviewColorVariables(formElement as unknown as ParentNode),
  ).not.toThrow();
});

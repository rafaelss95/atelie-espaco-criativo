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
  getAttribute: () => null;
  querySelector: () => unknown;
};

class MockElement {
  detail: MockProductDetail | null = null;
  category: string | null = null;

  closest() {
    return this.detail;
  }

  querySelector() {
    return null;
  }

  getAttribute() {
    return this.category;
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test("uses the selected gender accent for product preview colors", () => {
  const defaultForm = { querySelector: () => null } as unknown as ParentNode;
  const selectedBoy = {
    querySelector: (selector: string) =>
      selector === '[data-tone="boys"] input:checked' ? {} : null,
  } as unknown as ParentNode;
  const selectedGirl = {
    querySelector: (selector: string) =>
      selector === '[data-choice="gender"] input:checked' ? {} : null,
  } as unknown as ParentNode;
  expect(readProductBackgroundHex(defaultForm)).toBe("var(--color-accent)");
  expect(readProductAccentHex(defaultForm)).toBe("var(--color-accent)");
  expect(readProductBackgroundHex(selectedBoy)).toBe("var(--color-accent-boys)");
  expect(readProductAccentHex(selectedBoy)).toBe("var(--color-accent-boys)");
  expect(readProductBackgroundHex(selectedGirl)).toBe("var(--color-accent-girls)");
  expect(readProductAccentHex(selectedGirl)).toBe("var(--color-accent-girls)");
});

test("keeps baptism product previews gold regardless of gender selection", () => {
  vi.stubGlobal("Element", MockElement);
  const form = new MockElement();
  form.category = "batizado";
  form.detail = form as unknown as MockProductDetail;
  const baptismForm = Object.assign(form, {
    querySelector: (selector: string) =>
      selector === '[data-choice="gender"] input:checked' ? {} : null,
  }) as unknown as ParentNode;
  expect(readProductBackgroundHex(baptismForm)).toBe("var(--color-accent-baptism)");
  expect(readProductAccentHex(baptismForm)).toBe("var(--color-accent-baptism)");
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
  formElement.detail = { getAttribute: () => null, querySelector: () => stage };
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
    getAttribute: () => null,
    querySelector: () => ({
      style: { setProperty: vi.fn<(property: string, value: string) => void>() },
    }),
  };
  expect(() =>
    syncProductPreviewColorVariables(formElement as unknown as ParentNode),
  ).not.toThrow();
});

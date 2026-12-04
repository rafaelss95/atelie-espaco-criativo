import { describe, expect, test } from "vitest";
import {
  isStickerName,
  isStickerTone,
  stickerAssetPath,
  stickerGraphicClass,
  stickerRasterKey,
} from "#source/stickers.ts";

describe("sticker helpers", () => {
  test("recognizes catalog names and tones", () => {
    expect(isStickerName("star")).toBe(true);
    expect(isStickerName("missing")).toBe(false);
    expect(isStickerTone("dourado")).toBe(true);
    expect(isStickerTone("missing")).toBe(false);
  });
  test("builds asset paths and class names", () => {
    expect(stickerAssetPath("star")).toBe("assets/stickers/star.svg");
    expect(stickerGraphicClass("dourado")).toBe("sticker-graphic sticker-tone-dourado");
    expect(stickerRasterKey("star", "dourado")).toBe("star:dourado");
  });
});

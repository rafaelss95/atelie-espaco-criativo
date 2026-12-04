import { describe, expect, test } from "vitest";
import {
  isStickerName,
  isStickerTone,
  resolveStickerPaintColor,
  stickerAssetPath,
  stickerColorControlKey,
  stickerGraphicClass,
  stickerRasterKey,
  stickerToneFromHex,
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
  test("maps composer hex presets to sticker tones", () => {
    expect(stickerToneFromHex("#24729e")).toBe("azul");
    expect(resolveStickerPaintColor("#24729e")).toBe("azul");
    expect(stickerColorControlKey("#24729e")).toBe("azul");
    expect(resolveStickerPaintColor("#2f9d6a")).toBe("verde");
    expect(resolveStickerPaintColor("#112233")).toBe("#112233");
  });
});

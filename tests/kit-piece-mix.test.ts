import { expect, test } from "vitest";
import {
  formatMixDivision,
  kitMixByProductName,
  type KitPieceMix,
  splitLargestRemainder,
} from "#source/kit-piece-mix.ts";

function baptismMix(): KitPieceMix {
  const mix = kitMixByProductName["Kit Lembrancinhas Batizado & Anjinho"];
  if (!mix || "kind" in mix) {
    throw new Error("missing baptism mix");
  }
  return mix;
}

function genderRevealMix(): KitPieceMix {
  const mix = kitMixByProductName["Kit Chá Revelação Ursinhos Pastel"];
  if (!mix || "kind" in mix) {
    throw new Error("missing gender reveal mix");
  }
  return mix;
}

test("largest remainder matches baptism kit at ten pieces", () => {
  expect(splitLargestRemainder(10, baptismMix())).toEqual([4, 3, 3]);
});

test("largest remainder matches gender reveal kit at twenty-five pieces", () => {
  expect(splitLargestRemainder(25, genderRevealMix())).toEqual([13, 12]);
});

test("formats whatsapp division with final joiner", () => {
  const line = formatMixDivision(10, baptismMix(), ", ", " e ");
  expect(line).toBe("4 Caixas Anjinho, 3 Caixas Capela e 3 Porta‑Amêndoas/Bem‑Casado");
});

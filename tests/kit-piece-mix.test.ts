import { expect, test } from "vitest";
import type { KitPieceMix } from "#source/kit-piece-mix.ts";
import {
  easyAssemblyDivision,
  formatMixDivision,
  kitMixByProductName,
  splitLargestRemainder,
} from "#source/kit-piece-mix.ts";

const BAPTISM_MIX_PIECES = 10;
const BAPTISM_MIX_FIRST_PART = 4;
const BAPTISM_MIX_SECOND_PART = 3;
const BAPTISM_MIX_THIRD_PART = 3;
const GENDER_REVEAL_MIX_PIECES = 25;
const GENDER_REVEAL_MIX_FIRST_PART = 13;
const GENDER_REVEAL_MIX_SECOND_PART = 12;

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
  expect(splitLargestRemainder(BAPTISM_MIX_PIECES, baptismMix())).toEqual([
    BAPTISM_MIX_FIRST_PART,
    BAPTISM_MIX_SECOND_PART,
    BAPTISM_MIX_THIRD_PART,
  ]);
});

test("largest remainder matches gender reveal kit at twenty-five pieces", () => {
  expect(splitLargestRemainder(GENDER_REVEAL_MIX_PIECES, genderRevealMix())).toEqual([
    GENDER_REVEAL_MIX_FIRST_PART,
    GENDER_REVEAL_MIX_SECOND_PART,
  ]);
});

test("formats whatsapp division with final joiner", () => {
  const line = formatMixDivision(BAPTISM_MIX_PIECES, baptismMix(), ", ", " e ");
  expect(line).toBe("4 Caixas Anjinho, 3 Caixas Capela e 3 Porta‑Amêndoas/Bem‑Casado");
});

const SINGLE_PART_MIX: KitPieceMix = {
  parts: [{ pluralName: "Peças", singularName: "Peça", weight: 1 }],
  referenceTotal: 1,
};

test("formats a single-part mix without joiner", () => {
  expect(formatMixDivision(1, SINGLE_PART_MIX, ", ", " e ")).toBe("1 Peça");
});

test("easy assembly copy uses singular for one box", () => {
  expect(easyAssemblyDivision(1)).toBe("1 caixa pré‑cortada e vincada, com apliques 3D e laço");
});

const EASY_ASSEMBLY_BOXES = 3;
const TIE_BREAK_FIRST_PART_COUNT = 2;
const TIE_BREAK_SECOND_PART_COUNT = 1;
const TIE_BREAK_MIX_PIECES = 3;
const TIE_BREAK_MIX_REFERENCE_TOTAL = 2;
const TIE_BREAK_MIX_UNIT_WEIGHT = 1;

test("easy assembly copy uses plural for multiple boxes", () => {
  expect(easyAssemblyDivision(EASY_ASSEMBLY_BOXES)).toBe(
    "3 caixas pré‑cortadas e vincadas, cada uma com apliques 3D e laço",
  );
});

const TIE_BREAK_MIX: KitPieceMix = {
  parts: [
    { pluralName: "As", singularName: "A", weight: TIE_BREAK_MIX_UNIT_WEIGHT },
    { pluralName: "Bs", singularName: "B", weight: TIE_BREAK_MIX_UNIT_WEIGHT },
  ],
  referenceTotal: TIE_BREAK_MIX_REFERENCE_TOTAL,
};

test("breaks largest-remainder ties by part order", () => {
  expect(splitLargestRemainder(TIE_BREAK_MIX_PIECES, TIE_BREAK_MIX)).toEqual([
    TIE_BREAK_FIRST_PART_COUNT,
    TIE_BREAK_SECOND_PART_COUNT,
  ]);
});

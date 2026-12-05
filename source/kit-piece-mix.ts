export type MixPart = {
  pluralName: string;
  singularName: string;
  weight: number;
};

export type KitPieceMix = {
  parts: MixPart[];
  referenceTotal: number;
};

export type EasyAssemblyMixLine = {
  kind: "easy-assembly";
};

export type KitMixDefinition = KitPieceMix | EasyAssemblyMixLine;

const MIX_PART_WEIGHT_FIVE = 5;
const MIX_PART_WEIGHT_SIX = 6;
const MIX_PART_WEIGHT_TEN = 10;
const MIX_REFERENCE_TOTAL_FIFTEEN = 15;
const MIX_REFERENCE_TOTAL_TWENTY = 20;
const MIX_REFERENCE_TOTAL_THIRTY = 30;
const MIX_REFERENCE_TOTAL_FIFTY = 50;
const LUXURY_MIX: KitPieceMix = {
  parts: [
    { pluralName: "Caixas Milk", singularName: "Caixa Milk", weight: MIX_PART_WEIGHT_FIVE },
    { pluralName: "Pirâmides", singularName: "Pirâmide", weight: MIX_PART_WEIGHT_FIVE },
    { pluralName: "Sushi", singularName: "Sushi", weight: MIX_PART_WEIGHT_FIVE },
    {
      pluralName: "Porta‑Bis Duplo",
      singularName: "Porta‑Bis Duplo",
      weight: MIX_PART_WEIGHT_FIVE,
    },
  ],
  referenceTotal: MIX_REFERENCE_TOTAL_TWENTY,
};

const ADVENTURE_MIX: KitPieceMix = {
  parts: [
    { pluralName: "Caixas Milk", singularName: "Caixa Milk", weight: MIX_PART_WEIGHT_FIVE },
    { pluralName: "Cone/Pirâmide", singularName: "Cone/Pirâmide", weight: MIX_PART_WEIGHT_FIVE },
    { pluralName: "Maletinhas", singularName: "Maletinha", weight: MIX_PART_WEIGHT_FIVE },
    { pluralName: "Cubos 3D", singularName: "Cubo 3D", weight: MIX_PART_WEIGHT_FIVE },
  ],
  referenceTotal: MIX_REFERENCE_TOTAL_TWENTY,
};

const TABLE_COMBO_MIX: KitPieceMix = {
  parts: [
    { pluralName: "Milk", singularName: "Milk", weight: MIX_PART_WEIGHT_SIX },
    { pluralName: "Pirâmides", singularName: "Pirâmide", weight: MIX_PART_WEIGHT_SIX },
    { pluralName: "Hexagonais", singularName: "Hexagonal", weight: MIX_PART_WEIGHT_SIX },
    { pluralName: "Sacolinhas", singularName: "Sacolinha", weight: MIX_PART_WEIGHT_SIX },
    { pluralName: "Porta‑Tubete", singularName: "Porta‑Tubete", weight: MIX_PART_WEIGHT_SIX },
  ],
  referenceTotal: MIX_REFERENCE_TOTAL_THIRTY,
};

const BAPTISM_MIX: KitPieceMix = {
  parts: [
    { pluralName: "Caixas Anjinho", singularName: "Caixa Anjinho", weight: MIX_PART_WEIGHT_FIVE },
    { pluralName: "Caixas Capela", singularName: "Caixa Capela", weight: MIX_PART_WEIGHT_FIVE },
    {
      pluralName: "Porta‑Amêndoas/Bem‑Casado",
      singularName: "Porta‑Amêndoas/Bem‑Casado",
      weight: MIX_PART_WEIGHT_FIVE,
    },
  ],
  referenceTotal: MIX_REFERENCE_TOTAL_FIFTEEN,
};

const GENDER_REVEAL_MIX: KitPieceMix = {
  parts: [
    {
      pluralName: "caixas temáticas Menina",
      singularName: "caixa temática Menina",
      weight: MIX_PART_WEIGHT_TEN,
    },
    {
      pluralName: "caixas temáticas Menino",
      singularName: "caixa temática Menino",
      weight: MIX_PART_WEIGHT_TEN,
    },
  ],
  referenceTotal: MIX_REFERENCE_TOTAL_TWENTY,
};

const SUPER_PARTY_MIX: KitPieceMix = {
  parts: [
    { pluralName: "Milk", singularName: "Milk", weight: MIX_PART_WEIGHT_TEN },
    { pluralName: "Pirâmides", singularName: "Pirâmide", weight: MIX_PART_WEIGHT_TEN },
    { pluralName: "Sushi", singularName: "Sushi", weight: MIX_PART_WEIGHT_TEN },
    { pluralName: "Sacolinhas", singularName: "Sacolinha", weight: MIX_PART_WEIGHT_TEN },
    { pluralName: "Porta‑Bis", singularName: "Porta‑Bis", weight: MIX_PART_WEIGHT_TEN },
  ],
  referenceTotal: MIX_REFERENCE_TOTAL_FIFTY,
};

export const kitMixByProductName: Record<string, KitMixDefinition> = {
  "Combo Mesa Completa": TABLE_COMBO_MIX,
  "Kit Chá Revelação Ursinhos Pastel": GENDER_REVEAL_MIX,
  "Kit Festa Aventura 3D": ADVENTURE_MIX,
  "Kit Festa Luxo 3D": LUXURY_MIX,
  "Kit Lembrancinhas Batizado & Anjinho": BAPTISM_MIX,
  "Kit Montagem Fácil: Monte em Casa": { kind: "easy-assembly" },
  "Super Kit Festa Personalizada": SUPER_PARTY_MIX,
};

export function splitLargestRemainder(quantity: number, mix: KitPieceMix): number[] {
  const ideals = mix.parts.map((part) => (quantity * part.weight) / mix.referenceTotal);
  const floors = ideals.map((value) => Math.floor(value));
  const remainder = quantity - floors.reduce((sum, value) => sum + value, 0);
  const order = ideals
    .map((value, index) => ({ fraction: value - (floors[index] ?? 0), index }))
    .sort((left, right) => {
      if (right.fraction !== left.fraction) {
        return right.fraction - left.fraction;
      }
      return left.index - right.index;
    });
  const counts = [...floors];
  for (const winner of order.slice(0, remainder)) {
    const bucket = counts[winner.index] ?? 0;
    counts[winner.index] = bucket + 1;
  }
  return counts;
}

export function formatMixDivision(
  quantity: number,
  mix: KitPieceMix,
  comma: string,
  lastJoin: string,
): string {
  const counts = splitLargestRemainder(quantity, mix);
  const segments: string[] = [];
  for (const [index, part] of mix.parts.entries()) {
    const count = counts[index] ?? 0;
    const label = count === 1 ? part.singularName : part.pluralName;
    segments.push(`${count} ${label}`);
  }
  if (segments.length === 1) {
    return segments[0] ?? "";
  }
  const head = segments.slice(0, -1).join(comma);
  const last = segments[segments.length - 1] ?? "";
  return `${head}${lastJoin}${last}`;
}

export function easyAssemblyDivision(quantity: number): string {
  if (quantity === 1) {
    return "1 caixa pré‑cortada e vincada, com apliques 3D e laço";
  }
  return `${quantity} caixas pré‑cortadas e vincadas, cada uma com apliques 3D e laço`;
}

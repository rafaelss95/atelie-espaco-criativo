import type { DatabaseRow } from '#worker/shared.ts';
import { hasTexts, isListOf, isPayload } from '#source/api-payload.ts';
import { migratedDatabase } from '#source/local-api.ts';
import { SchoolLabelCategory } from '#source/school-label-category.ts';
import { SchoolLabelOptionKind } from '#source/school-label-option-kind.ts';
import { SchoolLabelTone } from '#source/school-label-tone.ts';
import { parsedJson } from '#worker/product-row.ts';

const categories = new Set<unknown>(Object.values(SchoolLabelCategory));
const optionKinds = new Set<unknown>(Object.values(SchoolLabelOptionKind));
const tones = new Set<unknown>(Object.values(SchoolLabelTone));

export async function activeSchoolLabels(): Promise<ReadonlyArray<SchoolLabel>> {
  const { results } = await migratedDatabase()
    .prepare('SELECT * FROM school_labels WHERE is_active = 1 ORDER BY sort_order')
    .all();
  return results.flatMap((row) => schoolLabelOf(row));
}

function isCategory(value: unknown): value is SchoolLabelCategory {
  return categories.has(value);
}

function isChoice(value: unknown): value is SchoolLabelChoice {
  return isPayload(value) && hasTexts(value, ['label']);
}

function isItem(value: unknown): value is SchoolLabelItem {
  return isPayload(value) && hasTexts(value, ['title']);
}

function isOption(value: unknown): value is SchoolLabelOption {
  return isPayload(value) && optionKinds.has(value.kind) && isListOf(value.choices, isChoice);
}

function isTone(value: unknown): value is SchoolLabelTone {
  return tones.has(value);
}

function optionalNumber(value: unknown): number | null {
  return typeof value === 'number' ? value : null;
}

function optionalText(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function schoolLabelOf(row: DatabaseRow): SchoolLabel[] {
  const items = parsedJson(row.items_json);
  const options = parsedJson(row.options_json);
  const { category, tone } = row;
  if (!isListOf(items, isItem) || !isListOf(options, isOption)) {
    return [];
  }
  if (!isCategory(category) || !isTone(tone)) {
    return [];
  }
  return [
    {
      category,
      description: String(row.description),
      items,
      itemsHeading: String(row.items_heading),
      material: optionalText(row.material),
      materialUse: optionalText(row.material_use),
      name: String(row.name),
      options,
      originalPriceInReais: optionalNumber(row.original_price_in_reais),
      pictureAlt: String(row.picture_alt),
      pictureName: String(row.picture_name),
      pictureNote: optionalText(row.picture_note),
      priceInReais: Number(row.price_in_reais),
      priceLabel: optionalText(row.price_label),
      slug: String(row.slug),
      tone,
    },
  ];
}

export type SchoolLabel = {
  category: SchoolLabelCategory;
  description: string;
  items: ReadonlyArray<SchoolLabelItem>;
  itemsHeading: string;
  material: string | null;
  materialUse: string | null;
  name: string;
  options: ReadonlyArray<SchoolLabelOption>;
  originalPriceInReais: number | null;
  pictureAlt: string;
  pictureName: string;
  pictureNote: string | null;
  priceInReais: number;
  priceLabel: string | null;
  slug: string;
  tone: SchoolLabelTone;
};

export type SchoolLabelChoice = {
  label: string;
  mark?: string;
  originalPriceInReais?: number;
  priceInReais?: number;
};

export type SchoolLabelItem = { count?: number; mark?: string; size?: string; title: string };

type SchoolLabelOption = { choices: ReadonlyArray<SchoolLabelChoice>; kind: SchoolLabelOptionKind };

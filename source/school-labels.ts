import { numberFrom } from '@rafaelss95/toolkit/parsed-number';
import type { SchoolLabelTone } from '#source/school-label-tone';
import type { DatabaseRow } from '#worker/shared';
import { hasTexts, isListOf, isPayload, parsedJson } from '#source/api-payload';
import { migratedDatabase } from '#source/local-api';
import { productionBusinessDaysOf } from '#source/production-time';
import { SchoolLabelCategory } from '#source/school-label-category';
import { SchoolLabelMaterialKind } from '#source/school-label-material-kind';
import { SchoolLabelOptionKind } from '#source/school-label-option-kind';
import { toneAt } from '#source/school-label-tone';

const ACTIVE_LABELS_QUERY = `
  SELECT school_labels.*, times.business_days AS production_business_days
  FROM school_labels
  LEFT JOIN school_label_production_times AS times
    ON times.slug = school_labels.slug AND times.minimum_quantity = 1
  WHERE is_active = 1
  ORDER BY sort_order
`;
const categories = new Set<unknown>(Object.values(SchoolLabelCategory));
const materialKinds = new Set<unknown>(Object.values(SchoolLabelMaterialKind));
const optionKinds = new Set<unknown>(Object.values(SchoolLabelOptionKind));

export async function activeSchoolLabels(): Promise<ReadonlyArray<SchoolLabel>> {
  const { results } = await migratedDatabase().prepare(ACTIVE_LABELS_QUERY).all();
  return results.flatMap((row, position) => schoolLabelOf(row, toneAt(position)));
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

function isMaterialKind(value: unknown): value is SchoolLabelMaterialKind {
  return materialKinds.has(value);
}

function isOption(value: unknown): value is SchoolLabelOption {
  return isPayload(value) && optionKinds.has(value.kind) && isListOf(value.choices, isChoice);
}

function optionalNumber(value: unknown): number | null {
  return typeof value === 'number' ? value : null;
}

function optionalText(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function schoolLabelOf(row: DatabaseRow, tone: SchoolLabelTone): ReadonlyArray<SchoolLabel> {
  const items = parsedJson(row.items_json);
  const options = parsedJson(row.options_json);
  const { category } = row;
  if (!isListOf(items, isItem) || !isListOf(options, isOption)) {
    return [];
  }
  if (!isCategory(category)) {
    return [];
  }
  return [
    {
      category,
      description: String(row.description),
      items,
      itemsHeading: optionalText(row.items_heading),
      material: String(row.material),
      materialKind: isMaterialKind(row.material_kind) ? row.material_kind : null,
      materialUse: String(row.material_use),
      name: String(row.name),
      options,
      originalPriceInReais: optionalNumber(row.original_price_in_reais),
      pictureAlt: String(row.picture_alt),
      pictureName: String(row.picture_name),
      priceInReais: numberFrom(String(row.price_in_reais)),
      productionBusinessDays: productionBusinessDaysOf(row),
      slug: String(row.slug),
      tone,
    },
  ];
}

export type SchoolLabel = {
  category: SchoolLabelCategory;
  description: string;
  items: ReadonlyArray<SchoolLabelItem>;
  itemsHeading: string | null;
  material: string;
  materialKind: SchoolLabelMaterialKind | null;
  materialUse: string;
  name: string;
  options: ReadonlyArray<SchoolLabelOption>;
  originalPriceInReais: number | null;
  pictureAlt: string;
  pictureName: string;
  priceInReais: number;
  productionBusinessDays: number;
  slug: string;
  tone: SchoolLabelTone;
};

export type SchoolLabelChoice = {
  count?: number;
  isWashable?: boolean;
  label: string;
  mark?: string;
  originalPriceInReais?: number;
  priceInReais?: number;
  use?: string;
};

export type SchoolLabelItem = { count?: number; mark?: string; size?: string; title: string };

type SchoolLabelOption = { choices: ReadonlyArray<SchoolLabelChoice>; kind: SchoolLabelOptionKind };
